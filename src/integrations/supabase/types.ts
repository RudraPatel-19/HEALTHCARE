export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      ambulances: {
        Row: {
          id: string;
          vehicle_number: string;
          status: string;
          latitude: number | null;
          longitude: number | null;
          last_updated: string;
          base_centre_id: string | null;
        };
        Insert: {
          id?: string;
          vehicle_number: string;
          status?: string;
          latitude?: number | null;
          longitude?: number | null;
          last_updated?: string;
          base_centre_id?: string | null;
        };
        Update: {
          id?: string;
          vehicle_number?: string;
          status?: string;
          latitude?: number | null;
          longitude?: number | null;
          last_updated?: string;
          base_centre_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ambulances_base_centre_id_fkey";
            columns: ["base_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      emergencies: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          severity: string | null;
          status: string;
          reported_by: string | null;
          created_at: string;
          health_centre_id: string | null;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          severity?: string | null;
          status?: string;
          reported_by?: string | null;
          created_at?: string;
          health_centre_id?: string | null;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          severity?: string | null;
          status?: string;
          reported_by?: string | null;
          created_at?: string;
          health_centre_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "emergencies_health_centre_id_fkey";
            columns: ["health_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      lab_samples: {
        Row: {
          id: string;
          patient_name: string;
          test_type: string;
          status: string;
          collected_at: string;
          health_centre_id: string | null;
        };
        Insert: {
          id?: string;
          patient_name: string;
          test_type: string;
          status?: string;
          collected_at?: string;
          health_centre_id?: string | null;
        };
        Update: {
          id?: string;
          patient_name?: string;
          test_type?: string;
          status?: string;
          collected_at?: string;
          health_centre_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "lab_samples_health_centre_id_fkey";
            columns: ["health_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      recent_activities: {
        Row: {
          id: string;
          text: string;
          type: string;
          created_at: string;
          health_centre_id: string | null;
        };
        Insert: {
          id?: string;
          text: string;
          type: string;
          created_at?: string;
          health_centre_id?: string | null;
        };
        Update: {
          id?: string;
          text?: string;
          type?: string;
          created_at?: string;
          health_centre_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "recent_activities_health_centre_id_fkey";
            columns: ["health_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      redistribution_requests: {
        Row: {
          id: string;
          medicine_id: string | null;
          quantity: number;
          status: string;
          from_centre_id: string | null;
          to_centre_id: string | null;
          requested_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          medicine_id?: string | null;
          quantity: number;
          status?: string;
          from_centre_id?: string | null;
          to_centre_id?: string | null;
          requested_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          medicine_id?: string | null;
          quantity?: number;
          status?: string;
          from_centre_id?: string | null;
          to_centre_id?: string | null;
          requested_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "redistribution_requests_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "redistribution_requests_from_centre_id_fkey";
            columns: ["from_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "redistribution_requests_to_centre_id_fkey";
            columns: ["to_centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      alerts: {
        Row: {
          centre_id: string | null;
          created_at: string;
          id: string;
          message: string;
          resolved: boolean;
          resolved_at: string | null;
          resolved_by: string | null;
          severity: Database["public"]["Enums"]["alert_severity"];
          source_module: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          centre_id?: string | null;
          created_at?: string;
          id?: string;
          message: string;
          resolved?: boolean;
          resolved_at?: string | null;
          resolved_by?: string | null;
          severity?: Database["public"]["Enums"]["alert_severity"];
          source_module?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          centre_id?: string | null;
          created_at?: string;
          id?: string;
          message?: string;
          resolved?: boolean;
          resolved_at?: string | null;
          resolved_by?: string | null;
          severity?: Database["public"]["Enums"]["alert_severity"];
          source_module?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "alerts_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      appointments: {
        Row: {
          centre_id: string;
          created_at: string;
          doctor_id: string | null;
          id: string;
          patient_id: string | null;
          patient_name: string;
          queue_number: number | null;
          reason: string | null;
          scheduled_at: string;
          status: Database["public"]["Enums"]["appointment_status"];
          updated_at: string;
        };
        Insert: {
          centre_id: string;
          created_at?: string;
          doctor_id?: string | null;
          id?: string;
          patient_id?: string | null;
          patient_name: string;
          queue_number?: number | null;
          reason?: string | null;
          scheduled_at: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          updated_at?: string;
        };
        Update: {
          centre_id?: string;
          created_at?: string;
          doctor_id?: string | null;
          id?: string;
          patient_id?: string | null;
          patient_name?: string;
          queue_number?: number | null;
          reason?: string | null;
          scheduled_at?: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
      beds: {
        Row: {
          admitted_at: string | null;
          bed_number: string;
          centre_id: string;
          created_at: string;
          id: string;
          notes: string | null;
          patient_id: string | null;
          status: Database["public"]["Enums"]["bed_status"];
          updated_at: string;
          ward: string;
        };
        Insert: {
          admitted_at?: string | null;
          bed_number: string;
          centre_id: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          patient_id?: string | null;
          status?: Database["public"]["Enums"]["bed_status"];
          updated_at?: string;
          ward: string;
        };
        Update: {
          admitted_at?: string | null;
          bed_number?: string;
          centre_id?: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          patient_id?: string | null;
          status?: Database["public"]["Enums"]["bed_status"];
          updated_at?: string;
          ward?: string;
        };
        Relationships: [
          {
            foreignKeyName: "beds_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "beds_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
      complaints: {
        Row: {
          category: string;
          centre_id: string | null;
          created_at: string;
          description: string;
          id: string;
          priority: string;
          resolved_at: string | null;
          status: Database["public"]["Enums"]["complaint_status"];
          subject: string;
          submitted_by: string | null;
          submitter_name: string | null;
          submitter_phone: string | null;
          updated_at: string;
        };
        Insert: {
          category?: string;
          centre_id?: string | null;
          created_at?: string;
          description: string;
          id?: string;
          priority?: string;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          subject: string;
          submitted_by?: string | null;
          submitter_name?: string | null;
          submitter_phone?: string | null;
          updated_at?: string;
        };
        Update: {
          category?: string;
          centre_id?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          priority?: string;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          subject?: string;
          submitted_by?: string | null;
          submitter_name?: string | null;
          submitter_phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaints_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      doctor_attendance: {
        Row: {
          attendance_date: string;
          centre_id: string;
          check_in: string | null;
          check_in_lat: number | null;
          check_in_lng: number | null;
          check_out: string | null;
          check_out_lat: number | null;
          check_out_lng: number | null;
          created_at: string;
          doctor_id: string;
          id: string;
        };
        Insert: {
          attendance_date?: string;
          centre_id: string;
          check_in?: string | null;
          check_in_lat?: number | null;
          check_in_lng?: number | null;
          check_out?: string | null;
          check_out_lat?: number | null;
          check_out_lng?: number | null;
          created_at?: string;
          doctor_id: string;
          id?: string;
        };
        Update: {
          attendance_date?: string;
          centre_id?: string;
          check_in?: string | null;
          check_in_lat?: number | null;
          check_in_lng?: number | null;
          check_out?: string | null;
          check_out_lat?: number | null;
          check_out_lng?: number | null;
          created_at?: string;
          doctor_id?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "doctor_attendance_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      health_centres: {
        Row: {
          address: string | null;
          bed_capacity: number;
          code: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          district: string;
          id: string;
          incharge_name: string | null;
          is_active: boolean;
          latitude: number | null;
          longitude: number | null;
          name: string;
          risk_score: number;
          state: string;
          type: Database["public"]["Enums"]["centre_type"];
          updated_at: string;
        };
        Insert: {
          address?: string | null;
          bed_capacity?: number;
          code?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          district: string;
          id?: string;
          incharge_name?: string | null;
          is_active?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name: string;
          risk_score?: number;
          state?: string;
          type?: Database["public"]["Enums"]["centre_type"];
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          bed_capacity?: number;
          code?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          created_at?: string;
          district?: string;
          id?: string;
          incharge_name?: string | null;
          is_active?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          name?: string;
          risk_score?: number;
          state?: string;
          type?: Database["public"]["Enums"]["centre_type"];
          updated_at?: string;
        };
        Relationships: [];
      };
      lab_tests: {
        Row: {
          centre_id: string;
          completed_at: string | null;
          created_at: string;
          id: string;
          patient_id: string | null;
          patient_name: string;
          requested_at: string;
          result: string | null;
          status: Database["public"]["Enums"]["lab_status"];
          technician_id: string | null;
          test_name: string;
          updated_at: string;
        };
        Insert: {
          centre_id: string;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          patient_id?: string | null;
          patient_name: string;
          requested_at?: string;
          result?: string | null;
          status?: Database["public"]["Enums"]["lab_status"];
          technician_id?: string | null;
          test_name: string;
          updated_at?: string;
        };
        Update: {
          centre_id?: string;
          completed_at?: string | null;
          created_at?: string;
          id?: string;
          patient_id?: string | null;
          patient_name?: string;
          requested_at?: string;
          result?: string | null;
          status?: Database["public"]["Enums"]["lab_status"];
          technician_id?: string | null;
          test_name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lab_tests_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lab_tests_patient_id_fkey";
            columns: ["patient_id"];
            isOneToOne: false;
            referencedRelation: "patients";
            referencedColumns: ["id"];
          },
        ];
      };
      medicine_batches: {
        Row: {
          batch_number: string;
          centre_id: string;
          cost_per_unit: number | null;
          created_at: string;
          created_by: string | null;
          expiry_date: string;
          id: string;
          manufacture_date: string | null;
          medicine_id: string;
          quantity: number;
          reorder_level: number;
          storage_temp: string | null;
          supplier: string | null;
          updated_at: string;
        };
        Insert: {
          batch_number: string;
          centre_id: string;
          cost_per_unit?: number | null;
          created_at?: string;
          created_by?: string | null;
          expiry_date: string;
          id?: string;
          manufacture_date?: string | null;
          medicine_id: string;
          quantity?: number;
          reorder_level?: number;
          storage_temp?: string | null;
          supplier?: string | null;
          updated_at?: string;
        };
        Update: {
          batch_number?: string;
          centre_id?: string;
          cost_per_unit?: number | null;
          created_at?: string;
          created_by?: string | null;
          expiry_date?: string;
          id?: string;
          manufacture_date?: string | null;
          medicine_id?: string;
          quantity?: number;
          reorder_level?: number;
          storage_temp?: string | null;
          supplier?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "medicine_batches_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "medicine_batches_medicine_id_fkey";
            columns: ["medicine_id"];
            isOneToOne: false;
            referencedRelation: "medicines";
            referencedColumns: ["id"];
          },
        ];
      };
      medicines: {
        Row: {
          category: string | null;
          created_at: string;
          form: string | null;
          generic_name: string | null;
          id: string;
          is_essential: boolean;
          manufacturer: string | null;
          name: string;
          strength: string | null;
          unit: string;
          updated_at: string;
        };
        Insert: {
          category?: string | null;
          created_at?: string;
          form?: string | null;
          generic_name?: string | null;
          id?: string;
          is_essential?: boolean;
          manufacturer?: string | null;
          name: string;
          strength?: string | null;
          unit?: string;
          updated_at?: string;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          form?: string | null;
          generic_name?: string | null;
          id?: string;
          is_essential?: boolean;
          manufacturer?: string | null;
          name?: string;
          strength?: string | null;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      patient_footfall: {
        Row: {
          centre_id: string;
          created_at: string;
          footfall_date: string;
          hour: number | null;
          id: string;
          patient_count: number;
        };
        Insert: {
          centre_id: string;
          created_at?: string;
          footfall_date?: string;
          hour?: number | null;
          id?: string;
          patient_count?: number;
        };
        Update: {
          centre_id?: string;
          created_at?: string;
          footfall_date?: string;
          hour?: number | null;
          id?: string;
          patient_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: "patient_footfall_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      patients: {
        Row: {
          aadhaar_last4: string | null;
          address: string | null;
          age: number | null;
          blood_group: string | null;
          centre_id: string | null;
          created_at: string;
          created_by: string | null;
          full_name: string;
          gender: string | null;
          id: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          aadhaar_last4?: string | null;
          address?: string | null;
          age?: number | null;
          blood_group?: string | null;
          centre_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          full_name: string;
          gender?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          aadhaar_last4?: string | null;
          address?: string | null;
          age?: number | null;
          blood_group?: string | null;
          centre_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          full_name?: string;
          gender?: string | null;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "patients_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          centre_id: string | null;
          created_at: string;
          designation: string | null;
          full_name: string | null;
          id: string;
          language: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          centre_id?: string | null;
          created_at?: string;
          designation?: string | null;
          full_name?: string | null;
          id: string;
          language?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          centre_id?: string | null;
          created_at?: string;
          designation?: string | null;
          full_name?: string | null;
          id?: string;
          language?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_centre_id_fkey";
            columns: ["centre_id"];
            isOneToOne: false;
            referencedRelation: "health_centres";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_clinical_staff: { Args: { _user_id: string }; Returns: boolean };
    };
    Enums: {
      alert_severity: "critical" | "warning" | "info";
      app_role: "admin" | "doctor" | "nurse" | "pharmacist" | "lab_technician";
      appointment_status: "scheduled" | "in_progress" | "completed" | "cancelled" | "no_show";
      bed_status: "available" | "occupied" | "maintenance" | "reserved";
      centre_type: "PHC" | "CHC" | "DH" | "SC";
      complaint_status: "open" | "investigating" | "resolved" | "rejected";
      lab_status: "pending" | "in_progress" | "completed" | "cancelled";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      alert_severity: ["critical", "warning", "info"],
      app_role: ["admin", "doctor", "nurse", "pharmacist", "lab_technician"],
      appointment_status: ["scheduled", "in_progress", "completed", "cancelled", "no_show"],
      bed_status: ["available", "occupied", "maintenance", "reserved"],
      centre_type: ["PHC", "CHC", "DH", "SC"],
      complaint_status: ["open", "investigating", "resolved", "rejected"],
      lab_status: ["pending", "in_progress", "completed", "cancelled"],
    },
  },
} as const;
