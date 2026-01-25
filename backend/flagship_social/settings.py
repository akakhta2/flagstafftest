from pathlib import Path
from decouple import config
import dj_database_url
from datetime import timedelta

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent
# LOG_DIR = BASE_DIR / "logs"
# LOG_DIR.mkdir(parents=True, exist_ok=True)

# Quick-start development settings - unsuitable for production
# See https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = config("SECRET_KEY")

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = config("DEBUG", default=False, cast=bool)

# ALLOWED_HOSTS = [host.strip() for host in config("ALLOWED_HOSTS", default="*").split(",")]
ALLOWED_HOSTS = ['*']
# Application definition

INSTALLED_APPS = [
    'jazzmin',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'polymorphic',
    'storages',
    'users',
    'permissions',
    'socialaccounts',
    'corsheaders',
    'tenants',
    'subscriptions',
    'team_management',
    'campaigns',

]



THIRDPARTY_APPS = [
    # Allauth apps
    'allauth',
    'allauth.account',
    # 'allauth.socialaccount',
    'allauth.socialaccount',
    # dj-rest-auth
    'dj_rest_auth',
    'dj_rest_auth.registration',
    # Django extensions
    'django_extensions',
    # DRF
    'rest_framework',
    'rest_framework.authtoken',
    #Google-Signup
    'allauth.socialaccount.providers.google', 
]

SOCIALACCOUNT_PROVIDERS = {
    'google': {
        # 'APP': {
        #     'client_id': config('GOOGLE_CLIENT_ID'),
        #     'secret': config('GOOGLE_CLIENT_SECRET'),
        #     'key': ''
        # },
        'SCOPE': [
            'profile',
            'email',
        ],
        'AUTH_PARAMS': {
            'access_type': 'offline',
             "prompt": "consent", 
        }
    }
}


INSTALLED_APPS += THIRDPARTY_APPS

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'allauth.account.middleware.AccountMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',


]

ROOT_URLCONF = 'flagship_social.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'flagship_social.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases

DATABASES = {
    'default': dj_database_url.config(
        default=config('DATABASE_URL')
    )
}


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS':{
            'min_length': 8,
        }
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
    {
        'NAME': 'flagship_social.validators.CustomPasswordValidator'
    }
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = 'static/'
#commit
# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
AUTH_USER_MODEL = 'users.User'

# ALLAUTH SETTINGS
SITE_ID = 1
AUTHENTICATION_BACKENDS = [
    'django.contrib.auth.backends.ModelBackend',
    'allauth.account.auth_backends.AuthenticationBackend',
]
ACCOUNT_USER_MODEL_USERNAME_FIELD = None
ACCOUNT_USERNAME_REQUIRED = False
ACCOUNT_AUTHENTICATION_METHOD = "email"
ACCOUNT_EMAIL_REQUIRED = True
ACCOUNT_EMAIL_VERIFICATION = 'none'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'EXCEPTION_HANDLER': 'flagship_social.utils.exceptions.custom_exception_handler',
     "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=600),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'AUTH_HEADER_TYPES': ('Bearer',),
}
FRONTEND_URL = config("FRONTEND_URL", default="http://localhost:5173")
REST_AUTH = {
     'USE_JWT': True,
     'JWT_AUTH_HTTPONLY':False,
    'REGISTER_SERIALIZER': 'users.api.v1.serializers.UserRegisterSerializer',
   
    # 'PASSWORD_RESET_USE_SITES_DOMAIN': False,
    # 'PASSWORD_RESET_CONFIRM_URL': 'auth/forget-password/setup-new-password/{uid}/{token}',
    'PASSWORD_RESET_SERIALIZER': 'users.api.v1.serializers.CustomPasswordResetSerializer',
}

CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True
CSRF_TRUSTED_ORIGINS = [
    "http://localhost:5173",
    "https://*.ngrok-free.app",
    "https://d1qvgtq7734d26.cloudfront.net",
    "https://dev.flagstaffsocial.com",
]
CORS_ALLOW_HEADERS = [
    'content-type',
    'authorization',
    "ngrok-skip-browser-warning",
]
CALLBACK_URL = config('CALLBACK_URL', default='http://localhost:5173/auth/signup')
# STRIPE_TEST_API_KEY = config('STRIPE_TEST_PUBLIC_KEY')
# STRIPE_TEST_API_KEY = config('STRIPE_TEST_SECTRET_KEY')
STRIPE_TEST_SECRET_KEY = config('STRIPE_TEST_SECRET_KEY')
STRIPE_SUCCESS_URL = config('STRIPE_SUCCESS_URL')
STRIPE_WEBHOOK_SECRET =  config('STRIPE_WEBHOOK_SECRET')

TWITTER_CLIENT_ID = config("TWITTER_CLIENT_ID")
TWITTER_REDIRECT_URI= config("TWITTER_REDIRECT_URI")
TWITTER_TOKEN_URL=config("TWITTER_TOKEN_URL")
TWITTER_CLIENT_SECRET= config("TWITTER_CLIENT_SECRET")
TWITTER_GET_USER_URL=config("TWITTER_GET_USER_URL")
TWITTER_CONSUMER_KEY = config("TWITTER_CONSUMER_KEY")
TWITTER_CONSUMER_SECRET = config("TWITTER_CONSUMER_SECRET")


# SOCIALACCOUNT_ADAPTER = "users.adapters.CustomSocialAccountAdapter"

GOOGLE_CALLBACK_URL = config("GOOGLE_CALLBACK_URL", default="http://localhost:5173/auth/signup")

SOCIALACCOUNT_AUTO_SIGNUP = True
SOCIALACCOUNT_EMAIL_VERIFICATION = "none"

ACCOUNT_UNIQUE_EMAIL = True
SOCIALACCOUNT_STORE_TOKENS = True


EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp.gmail.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = config("EMAIL_HOST_USER")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD")

# Site domain for reset links
SITE_ID = 1

DOMAIN = config("FRONTEND_URL", default="localhost")

FRONTEND_URL_INVITE=config("FRONTEND_URL_INVITE")
JAZZMIN_SETTINGS = {
    "site_title": "Flagstaff Admin",
    "site_header": "Flagstaff Control Panel",
    "welcome_sign": "Welcome to Flagstaff Social",
    "copyright": "© 2025 Flagstaff Inc",
    "show_sidebar": True,
    "hide_apps": ["auth"],  # Hide default auth if using custom user model
    "show_ui_builder": True,  # Enable live theme tweaks

    # Top Navigation
    "topmenu_links": [
        {"name": "Home", "url": "/", "permissions": ["auth.view_user"]},
        {"app": "subscriptions"},
        {"app": "permissions"},
        {"app": "users"},
        {"app": "campaigns"},
        {"app": "team_management"},
    ],

    # 🎨 Icons for models (FontAwesome)
    "icons": {
        # Core Django
        "admin.LogEntry": "fa-solid fa-file-lines",
        "auth.Group": "fa-solid fa-users-gear",
        "auth.User": "fa-solid fa-user",

        # Users app
        "users.User": "fa-solid fa-user-tie",

        # Permissions app
        "permissions.Module": "fa-solid fa-cubes",
        "permissions.Permission": "fa-solid fa-key",
        "permissions.Role": "fa-solid fa-id-badge",
        "permissions.RolePermission": "fa-solid fa-link",
        "permissions.UserRole": "fa-solid fa-user-shield",
        "permissions.UserPermissionOverride": "fa-solid fa-toggle-on",

        # Tenants app
        "tenants.Tenant": "fa-solid fa-building",
        "tenants.BrandTenant": "fa-solid fa-briefcase",

        # Subscriptions app
        "subscriptions.SubscriptionPlan": "fa-solid fa-box-open",
        "subscriptions.UserActivePlan": "fa-solid fa-clipboard-check",
        "subscriptions.PaymentHistory": "fa-solid fa-credit-card",

        # Campaigns app
        "campaigns.Campaign": "fa-solid fa-bullhorn",
        "campaigns.TwitterPost": "fa-brands fa-x-twitter",
        "campaigns.InstagramPost": "fa-brands fa-instagram",
        "campaigns.TikTokPost": "fa-brands fa-tiktok",

        # Team management app
        "team_management.Team": "fa-solid fa-people-group",
        "team_management.TeamInvite": "fa-solid fa-envelope-open-text",
        "team_management.TeamMember": "fa-solid fa-user-group",

        # Social Accounts app
        "socialaccounts.SocialAccount": "fa-solid fa-hashtag",
        "socialaccounts.SocialPlatform": "fa-solid fa-share-nodes",
    },

    # Optional — sidebar tweaks
    "navigation_expanded": True,
    "related_modal_active": True,
    "default_icon_parents": "fa-solid fa-folder",
    "default_icon_children": "fa-solid fa-file",
}

# MEDIA_URL = '/media/'
# MEDIA_ROOT = BASE_DIR / 'media'

OPENAI_API_KEY = config("OPENAI_API_KEY")
OPENAI_REASONING_MODEL = config("OPENAI_REASONING_MODEL", default="gpt-3.5-turbo")


AWS_DEFAULT_ACL = None
AWS_QUERYSTRING_AUTH = True 

# Media files
# DEFAULT_FILE_STORAGE = "storages.backends.s3boto3.S3Boto3Storage"

# AWS_ACCESS_KEY_ID = config("AWS_ACCESS_KEY_ID")
# AWS_SECRET_ACCESS_KEY = config("AWS_SECRET_ACCESS_KEY")
# AWS_STORAGE_BUCKET_NAME = config("AWS_STORAGE_BUCKET_NAME")
# AWS_S3_REGION_NAME = config("AWS_S3_REGION_NAME", default="us-east-2")
# AWS_S3_CUSTOM_DOMAIN = config("AWS_S3_CUSTOM_DOMAIN")
# MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/"
# AWS_S3_CUSTOM_DOMAIN = f"{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com"
# MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/"

DEFAULT_FILE_STORAGE = "storages.backends.s3boto3.S3Boto3Storage"

AWS_ACCESS_KEY_ID = config("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = config("AWS_SECRET_ACCESS_KEY")
AWS_STORAGE_BUCKET_NAME = config("AWS_STORAGE_BUCKET_NAME")
AWS_S3_REGION_NAME = config("AWS_S3_REGION_NAME", default="us-east-2")
AWS_S3_CUSTOM_DOMAIN = f"{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com"  # REST endpoint
AWS_DEFAULT_ACL = None
AWS_QUERYSTRING_AUTH = True  # optional: for signed URLs

MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/"

STATIC_ROOT = '/home/ubuntu/backend/flagstaff-social/staticfiles'

import os


LOG_DIR = os.path.join(BASE_DIR, 'logs')
if not os.path.exists(LOG_DIR):
    os.makedirs(LOG_DIR)

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'level': 'DEBUG',
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
        'file': {
            'level': 'DEBUG',
            'class': 'logging.handlers.RotatingFileHandler',
            'maxBytes': 5 * 1024 * 1024,      # 5 MB
            'backupCount': 5,                 # keep last 5 logs
            'filename': os.path.join(LOG_DIR, 'development.log'),
            'formatter': 'verbose',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['console', 'file'],
            'level': 'DEBUG',
            'propagate': True,
        },
        'flagstaffsocial': { 
            'handlers': ['console', 'file'],
            'level': 'DEBUG',
            'propagate': False,
        },
    },
}


#celery integration
CELERY_BROKER_URL = 'redis://localhost:6379/0'
CELERY_RESULT_BACKEND = 'redis://localhost:6379/0'
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'UTC'

# from celery.schedules import crontab
# CELERY_BEAT_SCHEDULE = {
#     "fetch_twitter_analytics_nightly": {
#         "task": "campaigns.tasks.fetch_twitter_analytics",
#         "schedule": crontab(minute=9, hour=8),  # 11:30 PM
#     },
# }

BEARER_TOKEN_TWITTER = config("BEARER_TOKEN_TWITTER")