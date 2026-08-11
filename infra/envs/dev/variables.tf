variable "aws_region" {
  description = "AWS Region to deploy to"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  default = "dev"
}

variable "db_name" {
  default = "gandi_dev"
}

variable "db_user" {
  default = "gandi_admin"
}

variable "db_password" {
  sensitive = true
}

variable "ssh_public_key" {
  description = "SSH Public Key for EC2 access (if needed here)"
  type        = string
  default     = ""
}
