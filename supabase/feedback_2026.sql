-- End-of-year community feedback from the /feedback page.
-- Run this in the Supabase SQL editor before sharing the /feedback link.

create table feedback_2026 (
  id uuid default gen_random_uuid() primary key,
  name text check (char_length(name) <= 120), -- empty when sent anonymously
  contact text check (char_length(contact) <= 200),
  rating smallint not null check (rating between 1 and 5),
  attended text check (char_length(attended) <= 500),
  impact_areas text check (char_length(impact_areas) <= 500),
  impact_story text check (char_length(impact_story) <= 3000),
  favourite_parts text check (char_length(favourite_parts) <= 500),
  favourite_reason text check (char_length(favourite_reason) <= 3000),
  improvements text check (char_length(improvements) <= 3000),
  next_year_topics text check (char_length(next_year_topics) <= 3000),
  share_permission text not null check (char_length(share_permission) <= 100),
  created_at timestamp with time zone default now()
);

alter table feedback_2026 enable row level security;

-- Public can send feedback, but nobody can read it with the anon key.
create policy "Allow public inserts" on feedback_2026
  for insert with check (true);
