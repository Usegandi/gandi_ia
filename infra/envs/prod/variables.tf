variable "aws_region" {
  description = "AWS Region to deploy to"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  default = "prod"
}

variable "db_name" {
  default = "gandi_prod"
}

variable "db_user" {
  default = "gandi_admin"
}

variable "db_password" {
  sensitive = true
}

variable "ssh_public_key" {
  description = "SSH Public Key for EC2 access"
  type        = string
  default     = ""
}

variable "aws_account_id" {
  description = "AWS Account ID for ECR images"
  type        = string
}

variable "image_tag" {
  description = "Docker image tag for deployment"
  type        = string
  default     = "latest"
}
