import { supabase } from '../supabaseClient';

export const issueService = {
  async getIssues(category = null, limit = 100) {
    let query = supabase
      .from('issues')
      .select('*, assignments(*)')
      .order('report_count', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(limit);
    if (category) query = query.eq('category', category);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async assignIssue(issueId, departmentId, workerId = null, slaHours = 48) {
    const { data, error } = await supabase.rpc('assign_issue_to_worker', {
      p_issue_id: issueId,
      p_department_id: departmentId,
      p_sla_hours: slaHours,
      p_worker_id: workerId,
    });
    if (error) throw error;
    return data;
  },

  async updateIssueStatus(issueId, status) {
    const { error } = await supabase.from('issues').update({ status, updated_at: new Date().toISOString() }).eq('id', issueId);
    if (error) throw error;
  },

  async getStats(departmentId = null) {
    const { data, error } = await supabase.rpc('get_department_stats', { p_department_id: departmentId });
    if (error) return null;
    return data;
  },

  async createIssue(issueData) {
    const { data, error } = await supabase.rpc('find_or_create_issue', {
      p_user_id: issueData.user_id,
      p_category: issueData.category,
      p_description: issueData.description,
      p_latitude: issueData.latitude,
      p_longitude: issueData.longitude,
      p_address: issueData.address,
      p_priority: issueData.priority || 'medium',
      p_urgency: issueData.urgency || 'medium'
    });
    if (error) throw error;
    
    // Update AI flags if provided
    if (issueData.ai) {
      await supabase.from('issues').update({
        is_ai_verified: issueData.ai.is_verified,
        ai_confidence_score: issueData.ai.confidence,
        predicted_category: issueData.ai.predicted
      }).eq('id', data.issue_id);
    }
    
    return data;
  },

  subscribeToIssues(category, callback) {
    return supabase
      .channel('issues-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'issues' }, callback)
      .subscribe();
  },
};

export const workerService = {
  async getWorkers(category = null) {
    let query = supabase.from('workers').select('*').order('performance_score', { ascending: false });
    if (category) query = query.eq('category', category);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async blockWorker(workerId, blocked) {
    const { error } = await supabase.from('workers').update({ is_blocked: blocked }).eq('id', workerId);
    if (error) throw error;
  },

  async getAssignments(workerId) {
    const { data, error } = await supabase.from('assignments').select('*, issues(*)').eq('worker_id', workerId);
    if (error) throw error;
    return data || [];
  },

  async triggerReassignment() {
    const { data, error } = await supabase.rpc('auto_reassign_breached_issues');
    if (error) throw error;
    return data;
  },
};
