export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type UserRole = 'customer' | 'admin'
export type ProductStatus = 'draft' | 'published' | 'archived'
export type AvailabilityStatus = 'in_stock' | 'out_of_stock' | 'low_stock' | 'pre_order'
export type EnquiryStatus = 'new' | 'read' | 'resolved'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          role: UserRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string
          image_url: string | null
          is_active: boolean
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string
          image_url?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string
          image_url?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          category_id: string | null
          name: string
          slug: string
          short_description: string
          description: string
          price: number
          previous_price: number | null
          currency: string
          stock_quantity: number
          availability_status: AvailabilityStatus
          status: ProductStatus
          is_featured: boolean
          is_bestseller: boolean
          is_new_arrival: boolean
          is_on_sale: boolean
          specifications: Json
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          name: string
          slug: string
          short_description?: string
          description?: string
          price: number
          previous_price?: number | null
          currency?: string
          stock_quantity?: number
          availability_status?: AvailabilityStatus
          status?: ProductStatus
          is_featured?: boolean
          is_bestseller?: boolean
          is_new_arrival?: boolean
          is_on_sale?: boolean
          specifications?: Json
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          name?: string
          slug?: string
          short_description?: string
          description?: string
          price?: number
          previous_price?: number | null
          currency?: string
          stock_quantity?: number
          availability_status?: AvailabilityStatus
          status?: ProductStatus
          is_featured?: boolean
          is_bestseller?: boolean
          is_new_arrival?: boolean
          is_on_sale?: boolean
          specifications?: Json
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          image_url: string
          storage_path: string | null
          alt_text: string
          is_primary: boolean
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          image_url: string
          storage_path?: string | null
          alt_text?: string
          is_primary?: boolean
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          image_url?: string
          storage_path?: string | null
          alt_text?: string
          is_primary?: boolean
          display_order?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }
      banners: {
        Row: {
          id: string
          title: string
          subtitle: string
          image_url: string
          button_text: string
          button_link: string
          is_active: boolean
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          subtitle?: string
          image_url?: string
          button_text?: string
          button_link?: string
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          subtitle?: string
          image_url?: string
          button_text?: string
          button_link?: string
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      enquiries: {
        Row: {
          id: string
          product_id: string | null
          customer_name: string
          email: string
          phone: string
          message: string
          status: EnquiryStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id?: string | null
          customer_name: string
          email?: string
          phone?: string
          message: string
          status?: EnquiryStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string | null
          customer_name?: string
          email?: string
          phone?: string
          message?: string
          status?: EnquiryStatus
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }
      site_settings: {
        Row: {
          id: string
          business_name: string
          business_description: string
          logo_url: string | null
          phone: string
          whatsapp: string
          email: string
          location: string
          currency: string
          social_links: Json
          about_content: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_name?: string
          business_description?: string
          logo_url?: string | null
          phone?: string
          whatsapp?: string
          email?: string
          location?: string
          currency?: string
          social_links?: Json
          about_content?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_name?: string
          business_description?: string
          logo_url?: string | null
          phone?: string
          whatsapp?: string
          email?: string
          location?: string
          currency?: string
          social_links?: Json
          about_content?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type ProductImage = Database['public']['Tables']['product_images']['Row']
export type Banner = Database['public']['Tables']['banners']['Row']
export type Enquiry = Database['public']['Tables']['enquiries']['Row']
export type SiteSettings = Database['public']['Tables']['site_settings']['Row']

export type ProductWithImages = Product & {
  product_images: ProductImage[]
  categories?: Pick<Category, 'id' | 'name' | 'slug'> | null
}

export type CategoryWithCount = Category & { product_count?: number }

export type ProductSpecification = { label: string; value: string }
