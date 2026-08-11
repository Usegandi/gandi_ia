output "function_url" {
  description = "The public URL for the lambda function"
  value       = aws_lambda_function_url.scraper_url.function_url
}

output "function_name" {
  description = "The name of the lambda function"
  value       = aws_lambda_function.scraper.function_name
}

output "iam_role_arn" {
  description = "The ARN of the IAM role for the lambda"
  value       = aws_iam_role.lambda_exec.arn
}
