from django.contrib import admin
from django.urls import path
from django.http import HttpResponse


def home(request):
    return HttpResponse("<h1>Django Server is Running!</h1><p>This is the Flagstaff Social Backend Django Application</p><p>Admin panel: /admin/</p>")


urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),
    # All other URLs temporarily disabled due to dependency installation issues
    # To enable full functionality, install: dj-rest-auth, django-extensions, and resolve cryptography issues
]
