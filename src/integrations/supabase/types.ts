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
      cards: {
        Row: {
          abilities: Json | null
          card_image_url: string | null
          color_accent: string | null
          created_at: string
          current_stage: string | null
          focus: string | null
          frame_theme: string | null
          id: string
          is_public: boolean | null
          looking_for: string[] | null
          mode: string | null
          momentum: string | null
          primary_archetype: string | null
          problem_statement: string | null
          secondary_trait: string | null
          share_slug: string | null
          title_tone: string | null
          updated_at: string
          user_id: string
          what_building: string | null
        }
        Insert: {
          abilities?: Json | null
          card_image_url?: string | null
          color_accent?: string | null
          created_at?: string
          current_stage?: string | null
          focus?: string | null
          frame_theme?: string | null
          id?: string
          is_public?: boolean | null
          looking_for?: string[] | null
          mode?: string | null
          momentum?: string | null
          primary_archetype?: string | null
          problem_statement?: string | null
          secondary_trait?: string | null
          share_slug?: string | null
          title_tone?: string | null
          updated_at?: string
          user_id: string
          what_building?: string | null
        }
        Update: {
          abilities?: Json | null
          card_image_url?: string | null
          color_accent?: string | null
          created_at?: string
          current_stage?: string | null
          focus?: string | null
          frame_theme?: string | null
          id?: string
          is_public?: boolean | null
          looking_for?: string[] | null
          mode?: string | null
          momentum?: string | null
          primary_archetype?: string | null
          problem_statement?: string | null
          secondary_trait?: string | null
          share_slug?: string | null
          title_tone?: string | null
          updated_at?: string
          user_id?: string
          what_building?: string | null
        }
        Relationships: []
      }
      conference_badges: {
        Row: {
          badge_type: string | null
          earned_at: string
          event_id: string | null
          event_name: string
          id: string
          role: string | null
          user_id: string
        }
        Insert: {
          badge_type?: string | null
          earned_at?: string
          event_id?: string | null
          event_name: string
          id?: string
          role?: string | null
          user_id: string
        }
        Update: {
          badge_type?: string | null
          earned_at?: string
          event_id?: string | null
          event_name?: string
          id?: string
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conference_badges_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_activity: {
        Row: {
          activity_type: string
          content: string | null
          created_at: string
          event_id: string
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          activity_type: string
          content?: string | null
          created_at?: string
          event_id: string
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          activity_type?: string
          content?: string | null
          created_at?: string
          event_id?: string
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_activity_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_announcements: {
        Row: {
          author_id: string
          content: string | null
          created_at: string
          event_id: string
          id: string
          pinned: boolean | null
          title: string
        }
        Insert: {
          author_id: string
          content?: string | null
          created_at?: string
          event_id: string
          id?: string
          pinned?: boolean | null
          title: string
        }
        Update: {
          author_id?: string
          content?: string | null
          created_at?: string
          event_id?: string
          id?: string
          pinned?: boolean | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_announcements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_attendees: {
        Row: {
          card_id: string | null
          event_id: string
          id: string
          joined_at: string
          user_id: string
        }
        Insert: {
          card_id?: string | null
          event_id: string
          id?: string
          joined_at?: string
          user_id: string
        }
        Update: {
          card_id?: string | null
          event_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_schedule: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          ends_at: string | null
          event_id: string
          id: string
          location: string | null
          sort_order: number | null
          starts_at: string
          title: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          event_id: string
          id?: string
          location?: string | null
          sort_order?: number | null
          starts_at: string
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          ends_at?: string | null
          event_id?: string
          id?: string
          location?: string | null
          sort_order?: number | null
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_schedule_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          accent_color: string | null
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          event_type: string | null
          frame_theme: string | null
          id: string
          judging_criteria: Json | null
          location: string | null
          logo_url: string | null
          max_team_size: number | null
          name: string
          prizes: Json | null
          slug: string
          start_date: string | null
          status: string | null
          submission_deadline: string | null
          updated_at: string
        }
        Insert: {
          accent_color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          frame_theme?: string | null
          id?: string
          judging_criteria?: Json | null
          location?: string | null
          logo_url?: string | null
          max_team_size?: number | null
          name: string
          prizes?: Json | null
          slug: string
          start_date?: string | null
          status?: string | null
          submission_deadline?: string | null
          updated_at?: string
        }
        Update: {
          accent_color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          frame_theme?: string | null
          id?: string
          judging_criteria?: Json | null
          location?: string | null
          logo_url?: string | null
          max_team_size?: number | null
          name?: string
          prizes?: Json | null
          slug?: string
          start_date?: string | null
          status?: string | null
          submission_deadline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      judging_scores: {
        Row: {
          comment: string | null
          created_at: string
          criteria_key: string
          id: string
          judge_id: string
          score: number
          submission_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          criteria_key: string
          id?: string
          judge_id: string
          score: number
          submission_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          criteria_key?: string
          id?: string
          judge_id?: string
          score?: number
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "judging_scores_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          about: string | null
          avatar_url: string | null
          company: string | null
          created_at: string
          experience_years: number | null
          featured_links: string[] | null
          full_name: string | null
          headline: string | null
          id: string
          job_title: string | null
          linkedin_url: string | null
          location: string | null
          skills: string[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          about?: string | null
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          experience_years?: number | null
          featured_links?: string[] | null
          full_name?: string | null
          headline?: string | null
          id?: string
          job_title?: string | null
          linkedin_url?: string | null
          location?: string | null
          skills?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          about?: string | null
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          experience_years?: number | null
          featured_links?: string[] | null
          full_name?: string | null
          headline?: string | null
          id?: string
          job_title?: string | null
          linkedin_url?: string | null
          location?: string | null
          skills?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      submission_reviews: {
        Row: {
          created_at: string
          id: string
          improvements: string | null
          is_public: boolean | null
          overall_feedback: string
          reviewer_id: string
          strengths: string | null
          submission_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          improvements?: string | null
          is_public?: boolean | null
          overall_feedback: string
          reviewer_id: string
          strengths?: string | null
          submission_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          improvements?: string | null
          is_public?: boolean | null
          overall_feedback?: string
          reviewer_id?: string
          strengths?: string | null
          submission_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submission_reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          created_at: string
          demo_url: string | null
          description: string | null
          event_id: string
          id: string
          repo_url: string | null
          screenshot_url: string | null
          status: string | null
          submitted_by: string
          tags: string[] | null
          team_id: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          created_at?: string
          demo_url?: string | null
          description?: string | null
          event_id: string
          id?: string
          repo_url?: string | null
          screenshot_url?: string | null
          status?: string | null
          submitted_by: string
          tags?: string[] | null
          team_id?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          demo_url?: string | null
          description?: string | null
          event_id?: string
          id?: string
          repo_url?: string | null
          screenshot_url?: string | null
          status?: string | null
          submitted_by?: string
          tags?: string[] | null
          team_id?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          id: string
          joined_at: string
          role: string | null
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          role?: string | null
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          event_id: string
          id: string
          looking_for_members: boolean | null
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          event_id: string
          id?: string
          looking_for_members?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          event_id?: string
          id?: string
          looking_for_members?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
