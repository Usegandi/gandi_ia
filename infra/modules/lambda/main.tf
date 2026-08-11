resource "aws_iam_role" "lambda_exec" {
  name = "gandi-lambda-${var.function_name}-${var.environment}-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Sid    = ""
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

# Attach Basic Execution role for Logs
resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "lambda_policy" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole" # Optional but good practice for VPC access later if needed
}

# Lambda Function from ECR image
resource "aws_lambda_function" "scraper" {
  function_name = "gandi-scraper-${var.environment}"
  role          = aws_iam_role.lambda_exec.arn
  package_type  = "Image"
  image_uri     = var.image_uri
  timeout       = var.timeout
  memory_size   = var.memory_size

  environment {
    variables = var.environment_variables
  }

  tags = {
    Name        = "gandi-scraper-${var.environment}"
    Environment = var.environment
  }
}

# Create a Function URL for the lambda
resource "aws_cloudwatch_log_group" "lambda_log_group" {
  name              = "/aws/lambda/${aws_lambda_function.scraper.function_name}"
  retention_in_days = 90
}

resource "aws_lambda_function_url" "scraper_url" {
  function_name      = aws_lambda_function.scraper.function_name
  authorization_type = "NONE" # Public with simple API_KEY validation in code for simplicity
}
