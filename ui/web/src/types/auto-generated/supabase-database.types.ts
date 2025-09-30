export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '12.2.3 (519615d)';
  };
  public: {
    Tables: {
      alternative_size: {
        Row: {
          article_id: string;
          created_at: string;
          id: number;
          size: string;
          system: string;
        };
        Insert: {
          article_id: string;
          created_at?: string;
          id?: number;
          size: string;
          system: string;
        };
        Update: {
          article_id?: string;
          created_at?: string;
          id?: number;
          size?: string;
          system?: string;
        };
        Relationships: [];
      };
      annotation: {
        Row: {
          annotated_by: string | null;
          article_id: string;
          created_at: string;
          id: number;
          metadata: Json | null;
          type: Database['public']['Enums']['annotation_type'];
          value: string;
        };
        Insert: {
          annotated_by?: string | null;
          article_id: string;
          created_at?: string;
          id?: number;
          metadata?: Json | null;
          type: Database['public']['Enums']['annotation_type'];
          value: string;
        };
        Update: {
          annotated_by?: string | null;
          article_id?: string;
          created_at?: string;
          id?: number;
          metadata?: Json | null;
          type?: Database['public']['Enums']['annotation_type'];
          value?: string;
        };
        Relationships: [];
      };
      article: {
        Row: {
          care_label_image_url: string;
          created_at: string;
          extra_metadata: Json | null;
          groundtruth_size: string | null;
          id: number;
          predicted_fit: string | null;
          predicted_material_composition: string | null;
          predicted_size: string | null;
          prompt: string | null;
          raw_prediction: string;
          real_fit: string | null;
          real_material_composition: string | null;
          real_size: string | null;
          report_id: number | null;
          updated_at: string;
          uuid_sku: string;
        };
        Insert: {
          care_label_image_url: string;
          created_at?: string;
          extra_metadata?: Json | null;
          groundtruth_size?: string | null;
          id?: number;
          predicted_fit?: string | null;
          predicted_material_composition?: string | null;
          predicted_size?: string | null;
          prompt?: string | null;
          raw_prediction: string;
          real_fit?: string | null;
          real_material_composition?: string | null;
          real_size?: string | null;
          report_id?: number | null;
          updated_at?: string;
          uuid_sku?: string;
        };
        Update: {
          care_label_image_url?: string;
          created_at?: string;
          extra_metadata?: Json | null;
          groundtruth_size?: string | null;
          id?: number;
          predicted_fit?: string | null;
          predicted_material_composition?: string | null;
          predicted_size?: string | null;
          prompt?: string | null;
          raw_prediction?: string;
          real_fit?: string | null;
          real_material_composition?: string | null;
          real_size?: string | null;
          report_id?: number | null;
          updated_at?: string;
          uuid_sku?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'article_report_id_fkey';
            columns: ['report_id'];
            isOneToOne: false;
            referencedRelation: 'report';
            referencedColumns: ['id'];
          },
        ];
      };
      comment: {
        Row: {
          article_id: number;
          comment_text: string | null;
          created_at: string;
          id: number;
          username: string | null;
        };
        Insert: {
          article_id: number;
          comment_text?: string | null;
          created_at?: string;
          id?: number;
          username?: string | null;
        };
        Update: {
          article_id?: number;
          comment_text?: string | null;
          created_at?: string;
          id?: number;
          username?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'Comment_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'Comment_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article_latest_status';
            referencedColumns: ['article_id'];
          },
          {
            foreignKeyName: 'Comment_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'latest_review';
            referencedColumns: ['article_id'];
          },
        ];
      };
      report: {
        Row: {
          created_at: string;
          filename: string;
          id: number;
          prompt: string | null;
        };
        Insert: {
          created_at?: string;
          filename: string;
          id?: number;
          prompt?: string | null;
        };
        Update: {
          created_at?: string;
          filename?: string;
          id?: number;
          prompt?: string | null;
        };
        Relationships: [];
      };
      review: {
        Row: {
          article_id: number;
          id: number;
          report_id: number;
          review_status: Database['public']['Enums']['review_status'];
          reviewed_at: string;
          reviewed_by: string;
        };
        Insert: {
          article_id: number;
          id?: number;
          report_id: number;
          review_status?: Database['public']['Enums']['review_status'];
          reviewed_at?: string;
          reviewed_by: string;
        };
        Update: {
          article_id?: number;
          id?: number;
          report_id?: number;
          review_status?: Database['public']['Enums']['review_status'];
          reviewed_at?: string;
          reviewed_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'review_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'review_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article_latest_status';
            referencedColumns: ['article_id'];
          },
          {
            foreignKeyName: 'review_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'latest_review';
            referencedColumns: ['article_id'];
          },
          {
            foreignKeyName: 'review_report_id_fkey';
            columns: ['report_id'];
            isOneToOne: false;
            referencedRelation: 'report';
            referencedColumns: ['id'];
          },
        ];
      };
      tag: {
        Row: {
          color: string;
          created_at: string;
          id: number;
          name: string;
        };
        Insert: {
          color?: string;
          created_at?: string;
          id?: number;
          name: string;
        };
        Update: {
          color?: string;
          created_at?: string;
          id?: number;
          name?: string;
        };
        Relationships: [];
      };
      tag_article: {
        Row: {
          article_id: number;
          tag_id: number;
        };
        Insert: {
          article_id: number;
          tag_id: number;
        };
        Update: {
          article_id?: number;
          tag_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'tag_article_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tag_article_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'article_latest_status';
            referencedColumns: ['article_id'];
          },
          {
            foreignKeyName: 'tag_article_article_id_fkey';
            columns: ['article_id'];
            isOneToOne: false;
            referencedRelation: 'latest_review';
            referencedColumns: ['article_id'];
          },
          {
            foreignKeyName: 'tag_article_tag_id_fkey';
            columns: ['tag_id'];
            isOneToOne: false;
            referencedRelation: 'tag';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      article_latest_status: {
        Row: {
          article_id: number | null;
          status: Database['public']['Enums']['review_status'] | null;
        };
        Relationships: [];
      };
      latest_review: {
        Row: {
          article_id: number | null;
          status: Database['public']['Enums']['review_status'] | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      article_with_latest_review_status: {
        Args: { report_id_input: number };
        Returns: {
          care_label_image_url: string;
          created_at: string;
          extra_metadata: Json;
          groundtruth_size: string;
          id: number;
          predicted_size: string;
          prompt: string;
          raw_prediction: string;
          real_size: string;
          report_id: number;
          status: string;
          updated_at: string;
          uuid_sku: string;
        }[];
      };
      article_with_latest_review_status_and_tags: {
        Args: { report_id_input: number };
        Returns: {
          care_label_image_url: string;
          created_at: string;
          extra_metadata: Json;
          groundtruth_size: string;
          id: number;
          predicted_size: string;
          prompt: string;
          raw_prediction: string;
          real_size: string;
          report_id: number;
          status: string;
          tags: string;
          updated_at: string;
          uuid_sku: string;
        }[];
      };
      article_with_latest_review_status_v2: {
        Args: { report_id_input: number };
        Returns: {
          care_label_image_url: string;
          created_at: string;
          extra_metadata: Json;
          groundtruth_size: string;
          id: number;
          predicted_fit: string;
          predicted_material_composition: string;
          predicted_size: string;
          prompt: string;
          raw_prediction: string;
          real_fit: string;
          real_material_composition: string;
          real_size: string;
          report_id: number;
          status: string;
          updated_at: string;
          uuid_sku: string;
        }[];
      };
      generate_dark_hex_color: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      get_random_poppy_color: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      get_review_progress: {
        Args: { report_id_input: number };
        Returns: {
          progress_percent: number;
          report_id: number;
          reviewed_articles_count: number;
          total_articles: number;
        }[];
      };
      tag_frequency_by_report: {
        Args: { report_id_input: number };
        Returns: {
          color: string;
          frequency: number;
          id: number;
          name: string;
        }[];
      };
    };
    Enums: {
      annotation_type: 'SIZE' | 'FIT' | 'MATERIAL_COMPOSITION';
      review_status: 'pending' | 'reviewed';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      annotation_type: ['SIZE', 'FIT', 'MATERIAL_COMPOSITION'],
      review_status: ['pending', 'reviewed'],
    },
  },
} as const;
