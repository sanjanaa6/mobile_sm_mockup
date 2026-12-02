export interface Profile {
  id: number;
  name: string;
  email: string;
  emp_id: string;
  phone_number: string;
  organization_name: string;
  roles: string[];
}

export interface ProfileResponse {
  success: boolean;
  data: Profile;
  message?: string;
}
