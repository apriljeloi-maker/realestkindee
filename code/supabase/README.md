# KIN DEE · Supabase setup

The Make preview uses browser storage for inventory and profile data. Label images
are previewed and processed in memory, not uploaded or stored. The UI does not
currently sign users in or send data to Supabase.

1. Link the Supabase project and apply `migrations/20260824000000_kindee.sql`.
2. Configure Supabase Auth before moving any data to the database. Connect only
   with the publishable key in the browser; never expose a service-role key.
3. Replace the local inventory/profile adapter with authenticated reads and
   writes. Join `food_inventory` to `expiration_dates`, `nutrition_info`, and
   `food_categories`; maintain one shared inventory snapshot for Home, Fridge,
   and Expiry. Recompute suggestions when it or user preferences change; treat
   `meal_recommendations` as an optional per-date cache, not an authority.
4. Upload label images only after user confirmation to the private
   `kindee-labels` bucket under `<user-id>/<random-id>.<extension>`. Store
   the object path and use a signed URL for preview. Clean up the image when
   its associated item is removed.

The preview is not intended for real health or personal data. Review consent,
retention, and access policies before deploying an app for minors.
