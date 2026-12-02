export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Relation = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relation[];
};

export type Database = {
  public: {
    Tables: {
      admin_profiles: Table<
        {
          user_id: string;
          full_name: string;
          role: "admin";
          is_active: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          full_name: string;
          role?: "admin";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        }
      >;
      menu_categories: Table<
        {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          position: number;
          is_active: boolean;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          position?: number;
          is_active?: boolean;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      menu_items: Table<
        {
          id: string;
          category_id: string | null;
          name: string;
          description: string;
          price: number;
          quantity: number;
          unit: string;
          image_path: string | null;
          position: number;
          is_active: boolean;
          is_available: boolean;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          category_id?: string | null;
          name: string;
          description?: string;
          price: number;
          quantity?: number;
          unit: string;
          image_path?: string | null;
          position?: number;
          is_active?: boolean;
          is_available?: boolean;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      customers: Table<
        {
          id: string;
          name: string;
          phone: string;
          whatsapp_phone: string | null;
          email: string | null;
          address: string | null;
          notes: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          name: string;
          phone: string;
          whatsapp_phone?: string | null;
          email?: string | null;
          address?: string | null;
          notes?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      enquiries: Table<
        {
          id: string;
          customer_id: string | null;
          customer_name: string;
          phone: string;
          email: string | null;
          event_type: string;
          event_date: string;
          guest_count: number;
          budget: number | null;
          message: string;
          status: "new" | "contacted" | "follow-up" | "confirmed" | "cancelled";
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          customer_id?: string | null;
          customer_name: string;
          phone: string;
          email?: string | null;
          event_type: string;
          event_date: string;
          guest_count: number;
          budget?: number | null;
          message: string;
          status?: "new" | "contacted" | "follow-up" | "confirmed" | "cancelled";
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      bookings: Table<
        {
          id: string;
          customer_id: string;
          program_name: string | null;
          event_type: string | null;
          event_date: string;
          start_time: string | null;
          end_time: string | null;
          venue: string;
          venue_address: string | null;
          city: string | null;
          guest_count: number;
          status: "enquiry" | "pending" | "confirmed" | "in_preparation" | "completed" | "cancelled";
          subtotal: number;
          total: number;
          advance_payment: number;
          remaining_balance: number;
          payment_status: "unpaid" | "partial" | "paid";
          payment_date: string | null;
          payment_notes: string | null;
          notes: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          customer_id: string;
          program_name?: string | null;
          event_type?: string | null;
          event_date: string;
          start_time?: string | null;
          end_time?: string | null;
          venue: string;
          venue_address?: string | null;
          city?: string | null;
          guest_count: number;
          status?: "enquiry" | "pending" | "confirmed" | "in_preparation" | "completed" | "cancelled";
          subtotal?: number;
          total?: number;
          advance_payment?: number;
          payment_date?: string | null;
          payment_notes?: string | null;
          notes?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      booking_items: Table<
        {
          id: string;
          booking_id: string;
          menu_item_id: string | null;
          item_name_snapshot: string;
          quantity: number;
          unit: string;
          unit_price_snapshot: number;
          preparation_instructions: string | null;
          kitchen_notes: string | null;
          line_total: number;
          created_at: string;
        },
        {
          id?: string;
          booking_id: string;
          menu_item_id?: string | null;
          item_name_snapshot: string;
          quantity: number;
          unit: string;
          unit_price_snapshot: number;
          preparation_instructions?: string | null;
          kitchen_notes?: string | null;
          created_at?: string;
        }
      >;
      tasks: Table<
        {
          id: string;
          created_by: string;
          title: string;
          description: string | null;
          due_date: string;
          due_time: string | null;
          priority: "low" | "medium" | "high";
          status: "pending" | "in_progress" | "completed";
          booking_id: string | null;
          visibility: "private" | "shared";
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          created_by: string;
          title: string;
          description?: string | null;
          due_date: string;
          due_time?: string | null;
          priority?: "low" | "medium" | "high";
          status?: "pending" | "in_progress" | "completed";
          booking_id?: string | null;
          visibility?: "private" | "shared";
          created_at?: string;
          updated_at?: string;
        }
      >;
      site_settings: Table<
        {
          setting_key: string;
          setting_value: Json;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          setting_key: string;
          setting_value?: Json;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      activity_logs: Table<
        {
          id: string;
          actor_id: string | null;
          action: "insert" | "update" | "delete";
          entity_table: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        },
        {
          id?: string;
          actor_id?: string | null;
          action: "insert" | "update" | "delete";
          entity_table: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      submit_public_enquiry: {
        Args: {
          p_customer_name: string;
          p_phone: string;
          p_email: string | null;
          p_event_type: string;
          p_event_date: string;
          p_guest_count: number;
          p_budget: number | null;
          p_message: string;
        };
        Returns: string | null;
      };
      create_booking: {
        Args: {
          p_customer_id: string;
          p_event_date: string;
          p_venue: string;
          p_guest_count: number;
          p_advance_payment: number;
          p_notes: string | null;
          p_items: Json;
        };
        Returns: string;
      };
      create_program_booking: {
        Args: {
          p_customer_id: string;
          p_program_name: string;
          p_event_type: string;
          p_event_date: string;
          p_start_time: string;
          p_end_time: string;
          p_venue: string;
          p_venue_address: string | null;
          p_city: string | null;
          p_guest_count: number;
          p_total_amount: number;
          p_advance_payment: number;
          p_payment_date: string | null;
          p_payment_notes: string | null;
          p_notes: string | null;
          p_items: Json;
        };
        Returns: string;
      };
      save_booking_menu: {
        Args: {
          p_booking_id: string;
          p_items: Json;
        };
        Returns: number;
      };
      convert_enquiry_to_customer: {
        Args: { p_enquiry_id: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
