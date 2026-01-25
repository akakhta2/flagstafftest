from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
import math

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "pageSize"
    max_page_size = 100

    def get_paginated_response(self, data):
        total_count = self.page.paginator.count
        page_size = self.get_page_size(self.request)
        current_page = self.page.number
        total_pages = math.ceil(total_count / page_size) if page_size else 1

        return Response({
            "count": total_count,
            "total_pages": total_pages,
            "current_page": current_page,
            "page_size": page_size,
            "next": self.get_next_link(),
            "previous": self.get_previous_link(),
            "results": data,
        })
