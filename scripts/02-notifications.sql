
-- Create fcm_tokens table to store user device tokens
CREATE TABLE IF NOT EXISTS fcm_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  device_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, token)
);

-- Enable RLS on fcm_tokens
ALTER TABLE fcm_tokens ENABLE ROW LEVEL SECURITY;

-- FCM Tokens RLS policies
CREATE POLICY "Users can manage their own FCM tokens" ON fcm_tokens
  FOR ALL USING (auth.uid() = user_id);

-- Create notifications table to keep history
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL, -- e.g., 'low_stock'
  data JSONB,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS on notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Notifications RLS policies
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_fcm_tokens_user_id ON fcm_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);

-- Trigger for updated_at on fcm_tokens
CREATE TRIGGER update_fcm_tokens_updated_at BEFORE UPDATE ON fcm_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to check low stock and trigger notification
-- This function will be called by a database webhook or another trigger
CREATE OR REPLACE FUNCTION public.check_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if stock is below threshold
  IF NEW.quantity_in_stock <= NEW.low_stock_threshold AND 
     (OLD.quantity_in_stock > NEW.low_stock_threshold OR OLD.quantity_in_stock IS NULL) THEN
    
    -- Insert into notifications table (this can be used as a record)
    INSERT INTO public.notifications (user_id, title, body, type, data)
    VALUES (
      NEW.store_id,
      'Stok Menipis!',
      'Produk ' || NEW.name || ' hanya tersisa ' || NEW.quantity_in_stock || ' unit.',
      'low_stock',
      jsonb_build_object('product_id', NEW.id, 'sku', NEW.sku)
    );
    
    -- Note: The actual Edge Function call will be handled by a Supabase Webhook
    -- configured in the Supabase Dashboard to trigger on INSERT into the 'notifications' table
    -- or on UPDATE of the 'products' table directly.
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to check stock on product update (DISABLED for now)
-- CREATE OR REPLACE TRIGGER on_product_stock_update
--   AFTER UPDATE OF quantity_in_stock ON public.products
--   FOR EACH ROW
--   EXECUTE FUNCTION public.check_product_stock();
