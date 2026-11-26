export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Views: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          full_name: string
          email: string
          phone: string
          profile_image_url: string | null
          father_name: string
          college_name: string
          university: string
          academic_year: string | null
          year_of_study: string
          semester: string
          branch: string
          section: string
          enrollment_number: string | null
          profile_complete: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name?: string
          email: string
          phone: string
          profile_image_url?: string | null
          father_name?: string
          college_name?: string
          university?: string
          academic_year?: string | null
          year_of_study?: string
          semester?: string
          branch?: string
          section?: string
          enrollment_number?: string | null
          profile_complete?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          email?: string
          phone?: string
          profile_image_url?: string | null
          father_name?: string
          college_name?: string
          university?: string
          academic_year?: string | null
          year_of_study?: string
          semester?: string
          branch?: string
          section?: string
          enrollment_number?: string | null
          profile_complete?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          id: string
          user_id: string
          subject_name: string
          subject_code: string
          semester: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subject_name: string
          subject_code: string
          semester: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subject_name?: string
          subject_code?: string
          semester?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Functions: {
      is_phone_registered: {
        Args: { p_phone: string }
        Returns: boolean
      }
    }
  }
}

export type ProfileRow = Database['public']['Tables']['profiles']['Row']
export type SubjectRow = Database['public']['Tables']['subjects']['Row']
