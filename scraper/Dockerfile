FROM public.ecr.aws/lambda/python:3.11

# Copy requirements and install
COPY requirements.txt ${LAMBDA_TASK_ROOT}
RUN pip install --no-cache-dir -r requirements.txt

# Copy all application files
COPY . ${LAMBDA_TASK_ROOT}

# The Lambda handler (main.py -> handler variable)
CMD [ "main.handler" ]
