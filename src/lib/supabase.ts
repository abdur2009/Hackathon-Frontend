import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      health_reports: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          report_type: string;
          report_date: string;
          file_url: string;
          file_type: string;
          ai_summary: string | null;
          ai_summary_urdu: string | null;
          key_findings: Record<string, any>;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['health_reports']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['health_reports']['Insert']>;
      };
      manual_vitals: {
        Row: {
          id: string;
          user_id: string;
          vital_date: string;
          blood_pressure_systolic: number | null;
          blood_pressure_diastolic: number | null;
          blood_sugar: number | null;
          weight: number | null;
          temperature: number | null;
          heart_rate: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['manual_vitals']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['manual_vitals']['Insert']>;
      };
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          date_of_birth: string | null;
          blood_group: string | null;
          allergies: string[];
          chronic_conditions: string[];
          emergency_contact: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
      };
    };
  };
}
