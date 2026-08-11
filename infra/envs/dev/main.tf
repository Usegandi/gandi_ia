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

  vpc_cidr             = "10.0.0.0/16"
  environment          = var.environment
  public_subnets_cidr  = ["10.0.1.0/24", "10.0.2.0/24"]
  private_subnets_cidr = ["10.0.101.0/24", "10.0.102.0/24"]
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
  private_subnet_ids  = module.vpc.private_subnet_ids
  environment         = var.environment
  db_name             = var.db_name
  db_user             = var.db_user
  db_password         = var.db_password
  ec2_sg_id           = module.ec2.web_sg_id
}

output "rds_endpoint" {
  value = module.rds.rds_endpoint
}

output "ec2_public_ip" {
  value = module.ec2.public_ip
}
