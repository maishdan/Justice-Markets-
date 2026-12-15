-- ==============================================================================
-- JUSTICE MARKETS KENYA - SUPABASE DATABASE MIGRATION SCRIPT
-- Copy and run this script in your Supabase SQL Editor (https://reapfdutnxvymfieqnxh.supabase.co)
-- ==============================================================================

-- 1. Create Profiles Table with full Buyer & Seller KYC fields
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL,
    full_name TEXT,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    gender TEXT,
    county TEXT,
    sub_county TEXT,
    ward TEXT,
    delivery_address TEXT,
    postal_code TEXT,
    account_type TEXT DEFAULT 'buyer',
    business_name TEXT,
    business_category TEXT,
    has_registered_business TEXT DEFAULT 'no',
    national_id TEXT,
    kra_pin TEXT,
    company_registration_no TEXT,
    settlement_info TEXT,
    kyc_status TEXT DEFAULT 'unverified',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create User Roles Table
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, role)
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
DROP POLICY IF EXISTS "Allow public profiles read access" ON public.profiles;
CREATE POLICY "Allow public profiles read access" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow users insert own profile" ON public.profiles;
CREATE POLICY "Allow users insert own profile" ON public.profiles FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow users update own profile" ON public.profiles;
CREATE POLICY "Allow users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Allow public roles read access" ON public.user_roles;
CREATE POLICY "Allow public roles read access" ON public.user_roles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow users insert own roles" ON public.user_roles;
CREATE POLICY "Allow users insert own roles" ON public.user_roles FOR INSERT WITH CHECK (true);

-- 5. Trigger for Automatic Profile & Role Creation on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (
        user_id,
        email,
        full_name,
        phone,
        county,
        sub_county,
        ward,
        delivery_address,
        postal_code,
        gender,
        account_type,
        business_name,
        business_category,
        has_registered_business,
        national_id,
        kra_pin,
        company_registration_no,
        settlement_info
    )
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'phone',
        NEW.raw_user_meta_data->>'county',
        NEW.raw_user_meta_data->>'sub_county',
        NEW.raw_user_meta_data->>'ward',
        NEW.raw_user_meta_data->>'delivery_address',
        NEW.raw_user_meta_data->>'postal_code',
        NEW.raw_user_meta_data->>'gender',
        COALESCE(NEW.raw_user_meta_data->>'account_type', 'buyer'),
        NEW.raw_user_meta_data->>'business_name',
        NEW.raw_user_meta_data->>'business_category',
        NEW.raw_user_meta_data->>'has_registered_business',
        NEW.raw_user_meta_data->>'national_id',
        NEW.raw_user_meta_data->>'kra_pin',
        NEW.raw_user_meta_data->>'company_registration_no',
        NEW.raw_user_meta_data->>'settlement_info'
    );

    INSERT INTO public.user_roles (user_id, role)
    VALUES (
        NEW.id,
        CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'vendor' THEN 'vendor' ELSE 'customer' END
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
