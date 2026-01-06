import boto3
import mimetypes
from botocore.exceptions import NoCredentialsError, ClientError
from django.conf import settings

def upload_file_to_s3(file_obj, s3_key):
    """
    Upload a file object to S3 using Django settings and return the public URL.

    :param file_obj: file object (InMemoryUploadedFile or TemporaryUploadedFile)
    :param s3_key: path/key in the bucket (e.g., 'playground_media/hello.png')
    :return: public URL of uploaded file
    """
    content_type, _ = mimetypes.guess_type(s3_key)
    if content_type is None:
        content_type = "application/octet-stream"

    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=getattr(settings, "AWS_S3_REGION_NAME", "us-east-2")
    )

    try:
        s3.upload_fileobj(
            Fileobj=file_obj,
            Bucket=settings.AWS_STORAGE_BUCKET_NAME,
            Key=s3_key,
            ExtraArgs={"ContentType": content_type}
        )

        url = f"https://{settings.AWS_S3_CUSTOM_DOMAIN}/{s3_key}"
        return url

    except NoCredentialsError:
        raise Exception("⚠️ Invalid AWS credentials")
    except ClientError as e:
        raise Exception(f"⚠️ Failed to upload to S3: {e}")
