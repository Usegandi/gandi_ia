variable "function_name" {
  description = "Name of the lambda function"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "image_uri" {
  description = "ECR image URI for the lambda"
  type        = string
}

variable "timeout" {
  description = "Timeout for the lambda function in seconds"
  type        = number
  default     = 300
}

variable "memory_size" {
  description = "Memory size for the lambda function in MB"
  type        = number
  default     = 512
}

variable "environment_variables" {
  description = "Environment variables for the lambda"
  type        = map(string)
  default     = {}
}
