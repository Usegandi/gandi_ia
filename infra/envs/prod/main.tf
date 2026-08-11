terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  backend "s3" {}
}

provider "aws" {
  region = var.aws_region
}

module "vpc" {
  source = "../../modules/vpc"

  vpc_cidr             = "10.1.0.0/16"
  environment          = var.environment
  public_subnets_cidr  = ["10.1.1.0/24", "10.1.2.0/24"]
  private_subnets_cidr = ["10.1.101.0/24", "10.1.102.0/24"]
}

module "ec2" {
  source = "../../modules/ec2"

  vpc_id           = module.vpc.vpc_id
  public_subnet_id = module.vpc.public_subnet_ids[0]
  environment      = var.environment
  ssh_public_key   = var.ssh_public_key
  instance_type    = "t3.small"
}


module "rds" {
  source = "../../modules/rds"

  vpc_id              = module.vpc.vpc_id
  vpc_cidr            = "10.1.0.0/16"
  private_subnet_ids  = module.vpc.private_subnet_ids
  environment         = var.environment
  db_name             = var.db_name
  db_user             = var.db_user
  db_password         = var.db_password
  ec2_sg_id           = module.ec2.web_sg_id
}

module "lambda_scraper" {
  source        = "../../modules/lambda"
  function_name = "scraper"
  environment   = var.environment
  image_uri     = "${var.aws_account_id}.dkr.ecr.${var.aws_region}.amazonaws.com/gandi/scraper:${var.image_tag}"
  
  environment_variables = {
    CORE_API_URL    = "https://${module.ec2.public_ip}" # Or custom domain if available
    SCRAPER_API_KEY = "dummy-key-for-now-replace-in-pipeline"
  }
}

output "rds_endpoint" {
  value = module.rds.rds_endpoint
}

output "scraper_lambda_url" {
  description = "The public URL for the scraper lambda"
  value       = module.lambda_scraper.function_url
}

output "rds_address" {
  description = "The hostname of the RDS instance (without port)"
  value       = module.rds.rds_address
}

output "ec2_public_ip" {
  description = "The static Elastic IP address of the EC2 instance"
  value       = module.ec2.public_ip
}

output "ec2_private_ip" {
  value = module.ec2.private_ip
}

output "web_sg_id" {
  value = module.ec2.web_sg_id
}

output "rds_sg_id" {
  value = module.rds.rds_sg_id
}

output "rds_subnet_group_id" {
  value = module.rds.rds_subnet_group_id
}

output "private_route_table_id" {
  value = module.vpc.private_route_table_id
}

output "vpc_main_nacl_id" {
  value = module.vpc.vpc_main_nacl_id
}
