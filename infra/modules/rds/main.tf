variable "vpc_id" {}
variable "private_subnet_ids" { type = list(string) }
variable "environment" {}
variable "db_name" {}
variable "db_user" {}
variable "db_password" { sensitive = true }
variable "vpc_cidr" { default = "10.0.0.0/16" }
variable "ec2_sg_id" { default = null }
variable "instance_class" { default = "db.t3.micro" }
variable "allocated_storage" { default = 20 }

resource "aws_db_subnet_group" "rds" {
  name_prefix = "gandi-rds-sn-${var.environment}-"
  subnet_ids  = var.private_subnet_ids

  tags = {
    Name        = "gandi-rds-subnet-group-${var.environment}"
    Environment = var.environment
  }
}

resource "aws_security_group" "rds" {
  name_prefix = "gandi-rds-sg-${var.environment}-"
  description = "Security group for RDS"
  vpc_id      = var.vpc_id

  tags = {
    Name        = "gandi-rds-sg-${var.environment}"
    Environment = var.environment
  }
}

resource "aws_vpc_security_group_ingress_rule" "rds_from_ec2" {
  security_group_id            = aws_security_group.rds.id
  referenced_security_group_id = var.ec2_sg_id
  from_port                    = 5432
  ip_protocol                  = "tcp"
  to_port                      = 5432

  tags = {
    Name = "rds-allow-ec2-sg-explicit"
  }
}
resource "aws_vpc_security_group_ingress_rule" "rds_from_vpc" {
  security_group_id            = aws_security_group.rds.id
  cidr_ipv4                    = "10.1.0.0/16" # Restored secure internal CIDR
  from_port                    = 5432
  ip_protocol                  = "tcp"
  to_port                      = 5432

  tags = {
    Name = "rds-allow-vpc-ONLY"
  }
}

resource "aws_vpc_security_group_egress_rule" "rds_all" {
  security_group_id            = aws_security_group.rds.id
  cidr_ipv4                    = "0.0.0.0/0"
  ip_protocol                  = "-1"
}

resource "aws_db_instance" "main" {
  identifier_prefix    = "gandi-${var.environment}-db-v2-"
  engine               = "postgres"
  engine_version       = "15"
  instance_class       = var.instance_class
  allocated_storage    = var.allocated_storage
  db_name              = var.db_name
  username             = var.db_user
  password             = var.db_password
  db_subnet_group_name = aws_db_subnet_group.rds.name
  vpc_security_group_ids = [aws_security_group.rds.id]
  skip_final_snapshot  = true
  publicly_accessible  = false

  tags = {
    Name        = "gandi-rds-${var.environment}"
    Environment = var.environment
    Project     = "gandi"
  }
}

output "rds_endpoint" {
  value = aws_db_instance.main.endpoint
}

output "rds_address" {
  value = aws_db_instance.main.address
}

output "rds_sg_id" {
  value = aws_security_group.rds.id
}

output "rds_subnet_group_id" {
  value = aws_db_subnet_group.rds.id
}
