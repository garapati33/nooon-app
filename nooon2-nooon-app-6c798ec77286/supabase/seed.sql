INSERT INTO
    auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        recovery_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) (
        select
            '00000000-0000-0000-0000-000000000000',
            'd3eb05d1-9193-4d6e-a7b6-f277f1d440e5',
            'authenticated',
            'authenticated',
            'org@test.com',
            crypt ('password', gen_salt ('bf')),
            current_timestamp,
            current_timestamp,
            current_timestamp,
            '{"provider":"email","providers":["email"]}',
            '{"userType": "ORGANIZATION_USER"}',
            current_timestamp,
            current_timestamp,
            '',
            '',
            '',
            ''
    );

INSERT INTO
    auth.identities (
        id,
        user_id,
        provider_id,
        identity_data,
        provider,
        last_sign_in_at,
        created_at,
        updated_at
    ) (
        select
            uuid_generate_v4 (),
            id,
            id,
            format('{"sub":"%s","email":"%s"}', id :: text, email) :: jsonb,
            'email',
            current_timestamp,
            current_timestamp,
            current_timestamp
        from
            auth.users
    );


INSERT INTO
    auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        recovery_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) (
        select
            '00000000-0000-0000-0000-000000000000',
            '2c67a079-c104-4286-a8aa-815bfc02c772',
            'authenticated',
            'authenticated',
            'noo@test.com',
            crypt ('password', gen_salt ('bf')),
            current_timestamp,
            current_timestamp,
            current_timestamp,
            '{"provider":"email","providers":["email"]}',
            '{"userType": "NOOON_WORKER"}',
            current_timestamp,
            current_timestamp,
            '',
            '',
            '',
            ''
    );

INSERT INTO
    auth.identities (
        id,
        user_id,
        provider_id,
        identity_data,
        provider,
        last_sign_in_at,
        created_at,
        updated_at
    ) (
        select
            uuid_generate_v4 (),
            id,
            id,
            format('{"sub":"%s","email":"%s"}', id :: text, email) :: jsonb,
            'emaill',
            current_timestamp,
            current_timestamp,
            current_timestamp
        from
            auth.users
    );


INSERT INTO
    auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        recovery_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) (
        select
            '00000000-0000-0000-0000-000000000000',
            '89fb4de3-26f8-4d91-aa87-565627627c01',
            'authenticated',
            'authenticated',
            'inf@test.com',
            crypt ('password', gen_salt ('bf')),
            current_timestamp,
            current_timestamp,
            current_timestamp,
            '{"provider":"email","providers":["email"]}',
            '{"userType": "INFLUENCER"}',
            current_timestamp,
            current_timestamp,
            '',
            '',
            '',
            ''
    );

INSERT INTO
    auth.identities (
        id,
        user_id,
        provider_id,
        identity_data,
        provider,
        last_sign_in_at,
        created_at,
        updated_at
    ) (
        select
            uuid_generate_v4 (),
            id,
            id,
            format('{"sub":"%s","email":"%s"}', id :: text, email) :: jsonb,
            'emailll',
            current_timestamp,
            current_timestamp,
            current_timestamp
        from
            auth.users
    );

INSERT INTO
    auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        recovery_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) (
        select
            '00000000-0000-0000-0000-000000000000',
            '3ff6bba4-a38c-4ec3-9cf3-e69d09c4086d',
            'authenticated',
            'authenticated',
            'inf2@test.com',
            crypt ('password', gen_salt ('bf')),
            current_timestamp,
            current_timestamp,
            current_timestamp,
            '{"provider":"email","providers":["email"]}',
            '{"userType": "INFLUENCER"}',
            current_timestamp,
            current_timestamp,
            '',
            '',
            '',
            ''
    );

INSERT INTO
    auth.identities (
        id,
        user_id,
        provider_id,
        identity_data,
        provider,
        last_sign_in_at,
        created_at,
        updated_at
    ) (
        select
            uuid_generate_v4 (),
            id,
            id,
            format('{"sub":"%s","email":"%s"}', id :: text, email) :: jsonb,
            'emaillll',
            current_timestamp,
            current_timestamp,
            current_timestamp
        from
            auth.users
    );


--  Create storage buckets, so we dont have to manually do so everytime 
--  we restart supabase docker containers

insert into storage.buckets
  (id, name)
values
  ('nooon-files', 'nooon-files');

CREATE POLICY "Authenticated users can select anything" 
ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'nooon-files');

CREATE POLICY "Authenticated users can insert anything" 
ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'nooon-files');

CREATE POLICY "Authenticated users can update anything"
ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'nooon-files');

CREATE POLICY "Authenticated users can delete anything"
ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'nooon-files');


-- insert into storage.buckets
--   (id, name)
-- values
--   ('internal', 'internal');