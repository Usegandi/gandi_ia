#!/bin/bash
set -e

INSTANCE_ID="$1"
PUBLIC_IP="$2"

wait_for_ssm_command() {
  local CMD_ID=$1
  local MAX_WAIT=${2:-60}
  local ELAPSED=0
  
  while [ $ELAPSED -lt $MAX_WAIT ]; do
    sleep 3
    ELAPSED=$((ELAPSED + 3))
    
    STATUS=$(aws ssm get-command-invocation \
      --command-id "$CMD_ID" \
      --instance-id $INSTANCE_ID \
      --query 'Status' \
      --output text 2>/dev/null || echo "Unknown")
    
    if [ "$STATUS" = "Success" ] || [ "$STATUS" = "Failed" ] || [ "$STATUS" = "Cancelled" ] || [ "$STATUS" = "TimedOut" ]; then
      echo "$STATUS"
      return 0
    fi
    
    if [ $((ELAPSED % 9)) -eq 0 ]; then
      echo "   Esperando comando SSM... ($ELAPSED/$MAX_WAIT segundos) - Estado: $STATUS"
    fi
  done
  
  echo "Timeout"
  return 1
}

echo "🔍 Verificando disponibilidad de SSM Agent..."
SSM_READY=$(aws ssm describe-instance-information \
  --filters "Key=InstanceIds,Values=$INSTANCE_ID" \
  --query 'InstanceInformationList[0].PingStatus' \
  --output text 2>/dev/null || echo "Unknown")

echo "   Estado SSM Agent: $SSM_READY"

if [ "$SSM_READY" != "Online" ]; then
  echo "⚠️  SSM Agent no está Online. Esperando 30 segundos adicionales..."
  sleep 30
  
  SSM_READY=$(aws ssm describe-instance-information \
    --filters "Key=InstanceIds,Values=$INSTANCE_ID" \
    --query 'InstanceInformationList[0].PingStatus' \
    --output text 2>/dev/null || echo "Unknown")
  echo "   Estado SSM Agent después de espera: $SSM_READY"
fi

echo ""
echo "💾 Ejecutando diagnóstico completo usando SSM..."
DIAG_CMD=$(aws ssm send-command \
  --instance-ids $INSTANCE_ID \
  --document-name "AWS-RunShellScript" \
  --parameters 'commands=[
    "echo ==== Estado del Sistema ====",
    "df -h /",
    "echo",
    "echo ==== Estado de SSH ====",
    "sudo systemctl status sshd --no-pager || sudo systemctl status ssh --no-pager || echo SSH service check failed",
    "echo",
    "echo ==== Proceso SSH ====",
    "ps aux | grep sshd | grep -v grep || echo No SSH daemon found",
    "echo",
    "echo ==== Espacio en /var/log ====",
    "df -h /var/log 2>/dev/null || echo /var/log check failed",
    "echo",
    "echo ==== Últimas líneas de cloud-init ====",
    "sudo tail -20 /var/log/cloud-init-output.log 2>/dev/null || echo cloud-init log not available",
    "echo",
    "echo ==== Verificación de red ====",
    "netstat -tlnp | grep :22 || ss -tlnp | grep :22 || echo Port 22 not listening"
  ]' \
  --query 'Command.CommandId' \
  --output text 2>/dev/null || echo "")

if [ -n "$DIAG_CMD" ]; then
  echo "   Comando SSM enviado: $DIAG_CMD"
  echo "   Esperando resultado (puede tardar hasta 60 segundos)..."
  
  CMD_STATUS=$(wait_for_ssm_command "$DIAG_CMD" 60)
  
  if [ "$CMD_STATUS" = "Success" ]; then
    SSM_OUTPUT=$(aws ssm get-command-invocation \
      --command-id "$DIAG_CMD" \
      --instance-id $INSTANCE_ID \
      --query 'StandardOutputContent' \
      --output text 2>/dev/null || echo "")
    
    SSM_ERROR=$(aws ssm get-command-invocation \
      --command-id "$DIAG_CMD" \
      --instance-id $INSTANCE_ID \
      --query 'StandardErrorContent' \
      --output text 2>/dev/null || echo "")
    
    if [ -n "$SSM_OUTPUT" ] || [ -n "$SSM_ERROR" ]; then
      echo ""
      echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
      echo "📋 RESULTADO DEL DIAGNÓSTICO SSM"
      echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
      if [ -n "$SSM_OUTPUT" ]; then
        echo "$SSM_OUTPUT"
      fi
      if [ -n "$SSM_ERROR" ]; then
        echo "Errores:"
        echo "$SSM_ERROR"
      fi
      echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
      echo ""
      
      DISK_USAGE=$(echo "$SSM_OUTPUT" | grep -E "^/dev/" | awk '{print $5}' | sed 's/%//' | head -1 || echo "")
      if [ -n "$DISK_USAGE" ] && [ "$DISK_USAGE" -gt 90 ]; then
        echo "❌ PROBLEMA CRÍTICO: Disco lleno ($DISK_USAGE% usado)"
        echo "🧹 Intentando limpieza automática usando SSM..."
        
        CLEANUP_CMD=$(aws ssm send-command \
          --instance-ids $INSTANCE_ID \
          --document-name "AWS-RunShellScript" \
          --parameters 'commands=[
            "sudo docker system prune -af --volumes 2>&1",
            "sudo docker image prune -af 2>&1",
            "sudo yum clean all 2>&1",
            "df -h /"
          ]' \
          --query 'Command.CommandId' \
          --output text 2>/dev/null || echo "")
        
        if [ -n "$CLEANUP_CMD" ]; then
          echo "   Comando de limpieza enviado, esperando..."
          CLEANUP_STATUS=$(wait_for_ssm_command "$CLEANUP_CMD" 120)
          
          if [ "$CLEANUP_STATUS" = "Success" ]; then
            CLEANUP_OUTPUT=$(aws ssm get-command-invocation \
              --command-id "$CLEANUP_CMD" \
              --instance-id $INSTANCE_ID \
              --query 'StandardOutputContent' \
              --output text 2>/dev/null || echo "")
            
            if [ -n "$CLEANUP_OUTPUT" ]; then
              echo "   Resultado de la limpieza:"
              echo "$CLEANUP_OUTPUT"
            fi
          fi
        fi
      fi
      
      echo ""
      echo "🔧 Intentando iniciar servicio SSH usando SSM..."
      START_SSH_CMD=$(aws ssm send-command \
        --instance-ids $INSTANCE_ID \
        --document-name "AWS-RunShellScript" \
        --parameters 'commands=[
          "sudo systemctl start sshd 2>&1 || sudo systemctl start ssh 2>&1 || echo SSH start failed",
          "sudo systemctl enable sshd 2>&1 || sudo systemctl enable ssh 2>&1 || echo SSH enable failed",
          "sleep 5",
          "sudo systemctl status sshd --no-pager || sudo systemctl status ssh --no-pager || echo SSH status check failed"
        ]' \
        --query 'Command.CommandId' \
        --output text 2>/dev/null || echo "")
      
      if [ -n "$START_SSH_CMD" ]; then
        echo "   Comando enviado, esperando..."
        START_STATUS=$(wait_for_ssm_command "$START_SSH_CMD" 30)
        
        if [ "$START_STATUS" = "Success" ]; then
          echo "✅ Comando de inicio SSH completado"
          sleep 10
        fi
      fi
    fi
  fi
fi

