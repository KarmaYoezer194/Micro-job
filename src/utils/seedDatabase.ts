import { supabase } from '@/integrations/supabase/client';
import { mockUsers, mockJobs, mockApplications, mockPayments, mockRatings } from '@/data/mockData';

export async function seedDatabase() {
  try {
    // Insert profiles
    console.log('Seeding profiles...');
    for (const user of mockUsers) {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar || '',
          skills: user.skills || [],
          rating: user.rating || 0,
          total_ratings: user.totalRatings || 0,
          bio: user.bio || '',
          phone: user.phone || '',
          location: user.location || '',
        });
      if (error) console.error('Error seeding user:', error);
    }

    // Insert jobs
    console.log('Seeding jobs...');
    for (const job of mockJobs) {
      const { error } = await supabase
        .from('jobs')
        .upsert({
          id: job.id,
          title: job.title,
          description: job.description,
          payment: job.payment,
          deadline: job.deadline,
          status: job.status,
          provider_id: job.providerId,
          provider_name: job.providerName,
          provider_rating: job.providerRating,
          category: job.category,
          location: job.location,
          image: job.image,
          worker_id: job.workerId || null,
          worker_name: job.workerName || null,
        });
      if (error) console.error('Error seeding job:', error);
    }

    // Insert applications
    console.log('Seeding applications...');
    for (const app of mockApplications) {
      const { error } = await supabase
        .from('applications')
        .upsert({
          id: app.id,
          job_id: app.jobId,
          job_title: app.jobTitle,
          worker_id: app.workerId,
          worker_name: app.workerName,
          worker_rating: app.workerRating,
          status: app.status,
          message: app.message,
        });
      if (error) console.error('Error seeding application:', error);
    }

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Seeding error:', error);
  }
}
