export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      broker_mandates: {
        Row: {
          broker_id: string
          commission_structure: string | null
          created_at: string
          end_date: string | null
          id: string
          is_exclusive: boolean | null
          project_id: string
          scope: Database["public"]["Enums"]["broker_scope"]
          start_date: string
          updated_at: string
        }
        Insert: {
          broker_id: string
          commission_structure?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_exclusive?: boolean | null
          project_id: string
          scope: Database["public"]["Enums"]["broker_scope"]
          start_date?: string
          updated_at?: string
        }
        Update: {
          broker_id?: string
          commission_structure?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_exclusive?: boolean | null
          project_id?: string
          scope?: Database["public"]["Enums"]["broker_scope"]
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "broker_mandates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      capital_stack: {
        Row: {
          committed_amount_eur: number
          created_at: string
          drawn_amount_eur: number
          id: string
          interest_rate: number | null
          maturity_date: string | null
          notes: string | null
          project_id: string
          provider_name: string
          type: Database["public"]["Enums"]["capital_type"]
          updated_at: string
        }
        Insert: {
          committed_amount_eur?: number
          created_at?: string
          drawn_amount_eur?: number
          id?: string
          interest_rate?: number | null
          maturity_date?: string | null
          notes?: string | null
          project_id: string
          provider_name: string
          type: Database["public"]["Enums"]["capital_type"]
          updated_at?: string
        }
        Update: {
          committed_amount_eur?: number
          created_at?: string
          drawn_amount_eur?: number
          id?: string
          interest_rate?: number | null
          maturity_date?: string | null
          notes?: string | null
          project_id?: string
          provider_name?: string
          type?: Database["public"]["Enums"]["capital_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "capital_stack_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_positions: {
        Row: {
          created_at: string
          expected_exit_date: string | null
          expected_irr: number | null
          id: string
          instrument_type: Database["public"]["Enums"]["instrument_type"]
          invested_amount_eur: number
          investor_id: string
          project_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          expected_exit_date?: string | null
          expected_irr?: number | null
          id?: string
          instrument_type: Database["public"]["Enums"]["instrument_type"]
          invested_amount_eur?: number
          investor_id: string
          project_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expected_exit_date?: string | null
          expected_irr?: number | null
          id?: string
          instrument_type?: Database["public"]["Enums"]["instrument_type"]
          invested_amount_eur?: number
          investor_id?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investor_positions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          company_name: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          email: string
          id: string
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_updates: {
        Row: {
          budget_status: Database["public"]["Enums"]["budget_status"] | null
          created_at: string
          created_by: string | null
          id: string
          image_urls: string[] | null
          percent_complete_overall: number | null
          project_id: string
          schedule_status: Database["public"]["Enums"]["schedule_status"] | null
          text: string | null
          title: string
          update_date: string
        }
        Insert: {
          budget_status?: Database["public"]["Enums"]["budget_status"] | null
          created_at?: string
          created_by?: string | null
          id?: string
          image_urls?: string[] | null
          percent_complete_overall?: number | null
          project_id: string
          schedule_status?:
            | Database["public"]["Enums"]["schedule_status"]
            | null
          text?: string | null
          title: string
          update_date?: string
        }
        Update: {
          budget_status?: Database["public"]["Enums"]["budget_status"] | null
          created_at?: string
          created_by?: string | null
          id?: string
          image_urls?: string[] | null
          percent_complete_overall?: number | null
          project_id?: string
          schedule_status?:
            | Database["public"]["Enums"]["schedule_status"]
            | null
          text?: string | null
          title?: string
          update_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_updates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          actual_end_date: string | null
          contingency_eur: number | null
          created_at: string
          description: string | null
          developer_id: string | null
          esg_rating: string | null
          hard_costs_eur: number | null
          id: string
          is_public_to_investors: boolean | null
          kfw_program: string | null
          location_city: string
          location_country: string
          location_state: string
          name: string
          permit_id: string | null
          planned_end_date: string | null
          soft_costs_eur: number | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          total_budget_eur: number | null
          updated_at: string
        }
        Insert: {
          actual_end_date?: string | null
          contingency_eur?: number | null
          created_at?: string
          description?: string | null
          developer_id?: string | null
          esg_rating?: string | null
          hard_costs_eur?: number | null
          id?: string
          is_public_to_investors?: boolean | null
          kfw_program?: string | null
          location_city: string
          location_country?: string
          location_state: string
          name: string
          permit_id?: string | null
          planned_end_date?: string | null
          soft_costs_eur?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          total_budget_eur?: number | null
          updated_at?: string
        }
        Update: {
          actual_end_date?: string | null
          contingency_eur?: number | null
          created_at?: string
          description?: string | null
          developer_id?: string | null
          esg_rating?: string | null
          hard_costs_eur?: number | null
          id?: string
          is_public_to_investors?: boolean | null
          kfw_program?: string | null
          location_city?: string
          location_country?: string
          location_state?: string
          name?: string
          permit_id?: string | null
          planned_end_date?: string | null
          soft_costs_eur?: number | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          total_budget_eur?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          created_at: string
          floor: number | null
          id: string
          list_price_eur: number | null
          project_id: string
          size_sqm: number | null
          status: Database["public"]["Enums"]["unit_status"]
          unit_number: string
          unit_type: Database["public"]["Enums"]["unit_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          floor?: number | null
          id?: string
          list_price_eur?: number | null
          project_id: string
          size_sqm?: number | null
          status?: Database["public"]["Enums"]["unit_status"]
          unit_number: string
          unit_type: Database["public"]["Enums"]["unit_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          floor?: number | null
          id?: string
          list_price_eur?: number | null
          project_id?: string
          size_sqm?: number | null
          status?: Database["public"]["Enums"]["unit_status"]
          unit_number?: string
          unit_type?: Database["public"]["Enums"]["unit_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      broker_has_mandate_for_project: {
        Args: { broker_uuid: string; project_uuid: string }
        Returns: boolean
      }
      developer_owns_project: {
        Args: { developer_uuid: string; project_uuid: string }
        Returns: boolean
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      seed_my_demo_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      seed_demo_data_for_user: {
        Args: { user_uuid: string }
        Returns: undefined
      }
      seed_investor_demo_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      seed_broker_demo_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "developer" | "investor" | "broker" | "admin"
      broker_scope: "sell_units" | "raise_equity" | "raise_debt"
      budget_status: "on_budget" | "over_budget" | "under_budget"
      capital_type: "equity" | "mezzanine_debt" | "senior_debt"
      instrument_type: "equity" | "loan" | "tokenized_share"
      project_status:
        | "planning"
        | "permitted"
        | "under_construction"
        | "completed"
        | "sold"
      schedule_status: "on_track" | "delayed" | "critical"
      unit_status: "available" | "reserved" | "sold"
      unit_type: "apartment" | "retail" | "office" | "parking"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["developer", "investor", "broker", "admin"],
      broker_scope: ["sell_units", "raise_equity", "raise_debt"],
      budget_status: ["on_budget", "over_budget", "under_budget"],
      capital_type: ["equity", "mezzanine_debt", "senior_debt"],
      instrument_type: ["equity", "loan", "tokenized_share"],
      project_status: [
        "planning",
        "permitted",
        "under_construction",
        "completed",
        "sold",
      ],
      schedule_status: ["on_track", "delayed", "critical"],
      unit_status: ["available", "reserved", "sold"],
      unit_type: ["apartment", "retail", "office", "parking"],
    },
  },
} as const
