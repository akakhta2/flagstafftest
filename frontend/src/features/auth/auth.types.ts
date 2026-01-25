export interface User {
  pk: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface GoogleAuthPayload {
  access_token: string;
};


export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
  tenant_type: string;
  role: string | null;
  name: string;
  brand: string | null;
  is_new_user?: boolean;
};
