from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        if isinstance(response.data, dict):
            # Flatten all error messages to a single string
            messages = []
            for key, value in response.data.items():
                if isinstance(value, list):  # If the value is a list, extend it
                    messages.extend([str(item) for item in value])  # Convert each item to string
                elif isinstance(value, dict):  # If the value is a dictionary
                    messages.append(str(value))  # You can choose to handle this in a better way, e.g., extract the message
                else:
                    messages.append(str(value))  # Convert to string if it's not a list or dict

            response.data = {
                'detail': ' '.join(messages)  # Join all messages into a single string
            }

    return response
