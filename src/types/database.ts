export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          esg_weight_environmental: number
          esg_weight_social: number
          esg_weight_governance: number
          auto_emission_calculation: boolean
          evidence_required: boolean
          badge_auto_award: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['organizations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          organization_id: string
          department_id: string | null
          full_name: string
          role: 'admin' | 'manager' | 'employee'
          xp_total: number
          points_balance: number
          status: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      departments: {
        Row: {
          id: string
          organization_id: string
          name: string
          code: string
          head_profile_id: string | null
          parent_department_id: string | null
          employee_count: number
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['departments']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['departments']['Insert']>
      }
      categories: {
        Row: {
          id: string
          organization_id: string
          name: string
          type: 'csr_activity' | 'challenge'
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      emission_factors: {
        Row: {
          id: string
          organization_id: string
          source_type: string
          item_name: string
          unit: string
          co2e_factor: number
          effective_from: string
          effective_to: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['emission_factors']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['emission_factors']['Insert']>
      }
      environmental_goals: {
        Row: {
          id: string
          organization_id: string
          department_id: string | null
          metric_name: string
          target_value: number
          baseline_value: number | null
          start_date: string
          target_date: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['environmental_goals']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['environmental_goals']['Insert']>
      }
      carbon_transactions: {
        Row: {
          id: string
          organization_id: string
          department_id: string
          source_type: string
          source_record_id: string | null
          emission_factor_id: string
          quantity: number
          co2e_kg: number
          transaction_date: string
          calculation_mode: string
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['carbon_transactions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['carbon_transactions']['Insert']>
      }
      esg_policies: {
        Row: {
          id: string
          organization_id: string
          title: string
          description: string | null
          document_url: string | null
          category: string | null
          version: number
          status: string
          published_at: string | null
          acknowledgement_deadline: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['esg_policies']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['esg_policies']['Insert']>
      }
      badges: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          unlock_rule_type: string
          unlock_rule_value: number
          icon: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['badges']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['badges']['Insert']>
      }
      rewards: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          points_required: number
          stock: number
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['rewards']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['rewards']['Insert']>
      }
      challenges: {
        Row: {
          id: string
          organization_id: string
          category_id: string
          title: string
          description: string | null
          xp: number
          difficulty: 'easy' | 'medium' | 'hard'
          evidence_required: boolean
          deadline: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['challenges']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['challenges']['Insert']>
      }
      challenge_participations: {
        Row: {
          id: string
          organization_id: string
          challenge_id: string
          employee_id: string
          progress: number
          proof_url: string | null
          approval: string
          xp_awarded: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['challenge_participations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['challenge_participations']['Insert']>
      }
      csr_activities: {
        Row: {
          id: string
          organization_id: string
          category_id: string
          title: string
          description: string | null
          department_id: string | null
          start_date: string
          end_date: string | null
          evidence_required: boolean
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['csr_activities']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['csr_activities']['Insert']>
      }
      employee_participations: {
        Row: {
          id: string
          organization_id: string
          employee_id: string
          activity_id: string
          proof_url: string | null
          approval_status: string
          points_earned: number
          completion_date: string | null
          approved_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['employee_participations']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['employee_participations']['Insert']>
      }
      policy_acknowledgements: {
        Row: {
          id: string
          organization_id: string
          policy_id: string
          employee_id: string
          acknowledged_at: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['policy_acknowledgements']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['policy_acknowledgements']['Insert']>
      }
      audits: {
        Row: {
          id: string
          organization_id: string
          department_id: string | null
          title: string
          audit_type: string | null
          scheduled_date: string
          completed_date: string | null
          auditor: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['audits']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['audits']['Insert']>
      }
      compliance_issues: {
        Row: {
          id: string
          organization_id: string
          audit_id: string
          severity: 'low' | 'medium' | 'high' | 'critical'
          description: string
          owner_id: string
          due_date: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['compliance_issues']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['compliance_issues']['Insert']>
      }
      department_scores: {
        Row: {
          id: string
          organization_id: string
          department_id: string
          period_start: string
          period_end: string
          environmental_score: number
          social_score: number
          governance_score: number
          total_score: number
          calculated_at: string
        }
        Insert: Omit<Database['public']['Tables']['department_scores']['Row'], 'id' | 'calculated_at'>
        Update: Partial<Database['public']['Tables']['department_scores']['Insert']>
      }
      reward_redemptions: {
        Row: {
          id: string
          organization_id: string
          employee_id: string
          reward_id: string
          points_deducted: number
          status: string
          redeemed_at: string
        }
        Insert: Omit<Database['public']['Tables']['reward_redemptions']['Row'], 'id' | 'redeemed_at'>
        Update: Partial<Database['public']['Tables']['reward_redemptions']['Insert']>
      }
      employee_badges: {
        Row: {
          id: string
          organization_id: string
          employee_id: string
          badge_id: string
          awarded_at: string
        }
        Insert: Omit<Database['public']['Tables']['employee_badges']['Row'], 'id' | 'awarded_at'>
        Update: Partial<Database['public']['Tables']['employee_badges']['Insert']>
      }
      training_records: {
        Row: {
          id: string
          organization_id: string
          employee_id: string
          training_name: string
          completed_at: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['training_records']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['training_records']['Insert']>
      }
      diversity_metrics: {
        Row: {
          id: string
          organization_id: string
          department_id: string | null
          period: string
          gender_diversity_ratio: number | null
          headcount: number | null
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['diversity_metrics']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['diversity_metrics']['Insert']>
      }
      notifications: {
        Row: {
          id: string
          organization_id: string
          recipient_id: string
          event_type: string
          message: string
          read_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notifications']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
      notification_settings: {
        Row: {
          id: string
          organization_id: string
          event_type: string
          in_app_enabled: boolean
          email_enabled: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notification_settings']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notification_settings']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: {
      get_user_org_id: { Args: Record<string, never>; Returns: string }
      get_user_role: { Args: Record<string, never>; Returns: string }
    }
    Enums: Record<string, never>
  }
}

// Convenience types
export type Organization = Database['public']['Tables']['organizations']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Department = Database['public']['Tables']['departments']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type EmissionFactor = Database['public']['Tables']['emission_factors']['Row']
export type EnvironmentalGoal = Database['public']['Tables']['environmental_goals']['Row']
export type CarbonTransaction = Database['public']['Tables']['carbon_transactions']['Row']
export type EsgPolicy = Database['public']['Tables']['esg_policies']['Row']
export type Badge = Database['public']['Tables']['badges']['Row']
export type Reward = Database['public']['Tables']['rewards']['Row']
export type Challenge = Database['public']['Tables']['challenges']['Row']
export type ChallengeParticipation = Database['public']['Tables']['challenge_participations']['Row']
export type CsrActivity = Database['public']['Tables']['csr_activities']['Row']
export type EmployeeParticipation = Database['public']['Tables']['employee_participations']['Row']
export type PolicyAcknowledgement = Database['public']['Tables']['policy_acknowledgements']['Row']
export type Audit = Database['public']['Tables']['audits']['Row']
export type ComplianceIssue = Database['public']['Tables']['compliance_issues']['Row']
export type DepartmentScore = Database['public']['Tables']['department_scores']['Row']
export type RewardRedemption = Database['public']['Tables']['reward_redemptions']['Row']
export type EmployeeBadge = Database['public']['Tables']['employee_badges']['Row']
export type TrainingRecord = Database['public']['Tables']['training_records']['Row']
export type DiversityMetric = Database['public']['Tables']['diversity_metrics']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type NotificationSetting = Database['public']['Tables']['notification_settings']['Row']
