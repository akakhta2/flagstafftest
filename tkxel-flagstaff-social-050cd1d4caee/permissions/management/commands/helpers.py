def get_allowed_invite_roles_for_role(role_name):
    mapping = {
        "brand_admin": ["Brand Admin","Manager", "Team Member", "View Only"],
        "manager": ["Team Member", "View Only"],
        "enterprise_admin": ["Brand Admin", "Manager", "Team Member", "View Only"],
        "flagstaff_social_admin": ["Enterprise Admin", "Brand Admin", "Manager", "Team Member", "View Only"],
    }
    return mapping.get(role_name, [])
