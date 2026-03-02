import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Job, Application, Payment } from '@/types';
import { mockJobs, mockApplications, mockPayments } from '@/data/mockData';
import { supabase } from '@/integrations/supabase/client';

interface JobContextType {
  jobs: Job[];
  applications: Application[];
  payments: Payment[];
  addJob: (job: Omit<Job, 'id' | 'createdAt'>) => void;
  updateJob: (jobId: string, updates: Partial<Job>) => void;
  applyToJob: (application: Omit<Application, 'id' | 'appliedAt'>) => void;
  updateApplication: (applicationId: string, status: 'pending' | 'accepted' | 'rejected') => void;
  getJobsByProvider: (providerId: string) => Job[];
  getJobsByWorker: (workerId: string) => Job[];
  getApplicationsByJob: (jobId: string) => Application[];
  getApplicationsByWorker: (workerId: string) => Application[];
}

const JobContext = createContext<JobContextType | undefined>(undefined);

export function JobProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [applications, setApplications] = useState<Application[]>(mockApplications);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [loading, setLoading] = useState(true);

  // Fetch data from database on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch jobs
        const { data: jobsData, error: jobsError } = await supabase
          .from('jobs')
          .select('*');
        if (jobsError) throw jobsError;
        if (jobsData) {
          setJobs(jobsData as Job[]);
        }

        // Fetch applications
        const { data: appsData, error: appsError } = await supabase
          .from('applications')
          .select('*');
        if (appsError) throw appsError;
        if (appsData) {
          setApplications(appsData as Application[]);
        }

        // Fetch payments
        const { data: paymentsData, error: paymentsError } = await supabase
          .from('payments')
          .select('*');
        if (paymentsError) throw paymentsError;
        if (paymentsData) {
          setPayments(paymentsData as Payment[]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const addJob = useCallback(async (jobData: Omit<Job, 'id' | 'createdAt'>) => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .insert([jobData])
        .select();
      
      if (error) throw error;
      if (data) {
        setJobs(prev => [data[0] as Job, ...prev]);
      }
    } catch (error) {
      console.error('Error adding job:', error);
    }
  }, []);

  const updateJob = useCallback(async (jobId: string, updates: Partial<Job>) => {
    try {
      const { error } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', jobId);
      
      if (error) throw error;
      
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, ...updates } : job
      ));
    } catch (error) {
      console.error('Error updating job:', error);
    }
  }, []);

  const applyToJob = useCallback(async (applicationData: Omit<Application, 'id' | 'appliedAt'>) => {
    try {
      const { data, error } = await supabase
        .from('applications')
        .insert([applicationData])
        .select();
      
      if (error) throw error;
      if (data) {
        setApplications(prev => [data[0] as Application, ...prev]);
      }
    } catch (error) {
      console.error('Error applying to job:', error);
    }
  }, []);

  const updateApplication = useCallback(async (applicationId: string, status: 'pending' | 'accepted' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', applicationId);
      
      if (error) throw error;

      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status } : app
      ));

      // If application is accepted, update job status and assign worker
      const application = applications.find(app => app.id === applicationId);
      if (application && status === 'accepted') {
        await updateJob(application.jobId, { 
          status: 'in-progress', 
          workerId: application.workerId, 
          workerName: application.workerName 
        });
      }
    } catch (error) {
      console.error('Error updating application:', error);
    }
  }, [applications, updateJob]);

  const getJobsByProvider = useCallback((providerId: string) => {
    return jobs.filter(job => job.providerId === providerId);
  }, [jobs]);

  const getJobsByWorker = useCallback((workerId: string) => {
    return jobs.filter(job => job.workerId === workerId);
  }, [jobs]);

  const getApplicationsByJob = useCallback((jobId: string) => {
    return applications.filter(app => app.jobId === jobId);
  }, [applications]);

  const getApplicationsByWorker = useCallback((workerId: string) => {
    return applications.filter(app => app.workerId === workerId);
  }, [applications]);

  return (
    <JobContext.Provider
      value={{
        jobs,
        applications,
        payments,
        addJob,
        updateJob,
        applyToJob,
        updateApplication,
        getJobsByProvider,
        getJobsByWorker,
        getApplicationsByJob,
        getApplicationsByWorker,
      }}
    >
      {children}
    </JobContext.Provider>
  );
}

export function useJob() {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error('useJob must be used within a JobProvider');
  }
  return context;
}
