export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          company_name: string | null;
          alert_email: string | null;
          alerts_enabled: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          company_name?: string | null;
          alert_email?: string | null;
          alerts_enabled?: boolean;
          created_at?: string;
        };
        Update: {
          email?: string;
          company_name?: string | null;
          alert_email?: string | null;
          alerts_enabled?: boolean;
        };
        Relationships: [];
      };
      monitors: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          url: string;
          type: "website" | "api";
          status: "online" | "down" | "slow";
          slow_threshold_ms: number;
          expected_status_code: number;
          enabled: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          url: string;
          type: "website" | "api";
          status?: "online" | "down" | "slow";
          slow_threshold_ms?: number;
          expected_status_code?: number;
          enabled?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          url?: string;
          type?: "website" | "api";
          status?: "online" | "down" | "slow";
          slow_threshold_ms?: number;
          expected_status_code?: number;
          enabled?: boolean;
        };
        Relationships: [];
      };
      monitor_checks: {
        Row: {
          id: string;
          monitor_id: string;
          checked_at: string;
          status_code: number | null;
          response_time_ms: number | null;
          result: "online" | "down" | "slow";
          error_message: string | null;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          checked_at?: string;
          status_code?: number | null;
          response_time_ms?: number | null;
          result: "online" | "down" | "slow";
          error_message?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      incidents: {
        Row: {
          id: string;
          monitor_id: string;
          started_at: string;
          resolved_at: string | null;
          status: "open" | "resolved";
          cause: string | null;
          alert_sent_at: string | null;
          recovery_alert_sent_at: string | null;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          started_at?: string;
          resolved_at?: string | null;
          status?: "open" | "resolved";
          cause?: string | null;
          alert_sent_at?: string | null;
          recovery_alert_sent_at?: string | null;
        };
        Update: {
          resolved_at?: string | null;
          status?: "open" | "resolved";
          cause?: string | null;
          alert_sent_at?: string | null;
          recovery_alert_sent_at?: string | null;
        };
        Relationships: [];
      };
      weekly_reports: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          week_end: string;
          uptime_percentage: number;
          downtime_incidents: number;
          average_response_time_ms: number;
          total_downtime_minutes: number;
          generated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          week_start: string;
          week_end: string;
          uptime_percentage: number;
          downtime_incidents: number;
          average_response_time_ms: number;
          total_downtime_minutes: number;
          generated_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
