import httpClient from '@/lib/httpClient';

/**
 * Approval service.
 * All approval/rejection workflow calls live here.
 */
const approvalService = {
  /**
   * Approve content by ID.
   */
  approveContent: async (contentId) => {
    const { data } = await httpClient.patch(`/approval/${contentId}/approve`);
    return data;
  },

  /**
   * Reject content by ID with a mandatory reason.
   * @param {string} contentId
   * @param {string} reason - rejection reason (mandatory)
   */
  rejectContent: async (contentId, reason) => {
    const { data } = await httpClient.patch(`/approval/${contentId}/reject`, {
      reason,
    });
    return data;
  },

  /**
   * Get approval history for a content item.
   */
  getApprovalHistory: async (contentId) => {
    const { data } = await httpClient.get(`/approval/${contentId}/history`);
    return data;
  },
};

export default approvalService;
