import axios from "axios";
import { API_URL } from "../config.js";

const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
    // Auth - Merged from Main & Chapters
    login: async (code) => {
        const res = await axios.post(`${API_URL}/auth/linkedin`, { code });
        return res.data;
    },
    verifyOTP: async (token, otp) => {
        const res = await axios.post(`${API_URL}/auth/verify-otp`, { token, otp });
        return res.data;
    },
    resendOTP: async (token) => {
        const res = await axios.post(`${API_URL}/auth/resend-otp`, { token });
        return res.data;
    },
    getMe: async () => {
        const res = await axios.get(`${API_URL}/auth/me`, { headers: getAuthHeader() });
        return res.data;
    },
    completeProfile: async (data) => {
        const res = await axios.post(`${API_URL}/auth/complete-profile`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Members (Admin)
    getMembers: async (params = {}) => {
        const res = await axios.get(`${API_URL}/members`, { 
            headers: getAuthHeader(),
            params
        });
        return res.data;
    },
    updateMemberStatus: async (id, status, reason = "") => {
        const res = await axios.put(`${API_URL}/members/${id}/status`, { status, reason }, { headers: getAuthHeader() });
        return res.data;
    },
    promoteAdmin: async (id) => {
        const res = await axios.put(`${API_URL}/members/${id}/promote`, {}, { headers: getAuthHeader() });
        return res.data;
    },
    deleteMember: async (id, reason = "") => {
        const res = await axios.delete(`${API_URL}/members/${id}`, { 
            headers: getAuthHeader(),
            params: { reason }
        });
        return res.data;
    },
    getAdminStats: async () => {
        const res = await axios.get(`${API_URL}/members/stats`, { headers: getAuthHeader() });
        return res.data;
    },
    sendMassMail: async (data) => {
        const res = await axios.post(`${API_URL}/members/mass-mail`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Events
    getEvents: async () => {
        const res = await axios.get(`${API_URL}/events`);
        return res.data;
    },
    getEventById: async (id) => {
        const res = await axios.get(`${API_URL}/events/${id}`);
        return res.data;
    },
    createEvent: async (formData) => {
        const res = await axios.post(`${API_URL}/events`, formData, { 
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" } 
        });
        return res.data;
    },
    updateEvent: async (id, formData) => {
        const res = await axios.put(`${API_URL}/events/${id}`, formData, { 
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" } 
        });
        return res.data;
    },
    deleteEvent: async (id) => {
        const res = await axios.delete(`${API_URL}/events/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // Comments
    getComments: async (eventId) => {
        const res = await axios.get(`${API_URL}/comments/${eventId}`);
        return res.data;
    },
    postComment: async (commentData) => {
        const res = await axios.post(`${API_URL}/comments`, commentData, { headers: getAuthHeader() });
        return res.data;
    },
    deleteComment: async (commentId) => {
        const res = await axios.delete(`${API_URL}/comments/${commentId}`, { headers: getAuthHeader() });
        return res.data;
    },

    // Partners
    getPartners: async () => {
        const res = await axios.get(`${API_URL}/partners`);
        return res.data;
    },
    createPartnerInquiry: async (data) => {
        const res = await axios.post(`${API_URL}/partners`, data);
        return res.data;
    },

    // Sponsors
    getSponsors: async () => {
        const res = await axios.get(`${API_URL}/sponsors`);
        return res.data;
    },
    createSponsorInquiry: async (data) => {
        const res = await axios.post(`${API_URL}/sponsors`, data);
        return res.data;
    },

    // Display Sponsors (Logos)
    getDisplaySponsors: async (params = {}) => {
        const res = await axios.get(`${API_URL}/display-sponsors`, { params });
        return res.data;
    },
    createDisplaySponsor: async (data) => {
        const res = await axios.post(`${API_URL}/display-sponsors`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateDisplaySponsor: async (id, data) => {
        const res = await axios.put(`${API_URL}/display-sponsors/${id}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    deleteDisplaySponsor: async (id) => {
        const res = await axios.delete(`${API_URL}/display-sponsors/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // Mentors
    getMentors: async () => {
        const res = await axios.get(`${API_URL}/mentors`);
        return res.data;
    },
    createMentor: async (formData) => {
        const res = await axios.post(`${API_URL}/mentors`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    updateMentor: async (id, formData) => {
        const res = await axios.put(`${API_URL}/mentors/${id}`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    deleteMentor: async (id) => {
        const res = await axios.delete(`${API_URL}/mentors/${id}`, { headers: getAuthHeader() });
        return res.data;
    },
    undoMemberStatus: async (id) => {
        const res = await axios.put(`${API_URL}/members/${id}/undo`, {}, { headers: getAuthHeader() });
        return res.data;
    },
    updateUserRole: async (id, role) => {
        const res = await axios.patch(`${API_URL}/members/${id}/role`, { role }, { headers: getAuthHeader() });
        return res.data;
    },

    // Committee
    getCommittee: async () => {
        const res = await axios.get(`${API_URL}/committee`);
        return res.data;
    },
    createCommitteeMember: async (formData) => {
        const res = await axios.post(`${API_URL}/committee`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    deleteCommitteeMember: async (id) => {
        const res = await axios.delete(`${API_URL}/committee/${id}`, { headers: getAuthHeader() });
        return res.data;
    },
    updateCommitteeMember: async (id, formData) => {
        const res = await axios.put(`${API_URL}/committee/${id}`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },

    // Gallery
    getGalleryItems: async () => {
        const res = await axios.get(`${API_URL}/gallery`);
        return res.data;
    },
    createGalleryItem: async (formData) => {
        const res = await axios.post(`${API_URL}/gallery`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    updateGalleryItem: async (id, data) => {
        const res = await axios.put(`${API_URL}/gallery/${id}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    deleteGalleryItem: async (id) => {
        const res = await axios.delete(`${API_URL}/gallery/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // Quiz - Taken from Main Logic
    getQuizQuestions: async () => {
        const res = await axios.get(`${API_URL}/quiz`);
        return res.data;
    },
    createQuizQuestion: async (data) => {
        const res = await axios.post(`${API_URL}/quiz`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateQuizQuestion: async (id, data) => {
        const res = await axios.put(`${API_URL}/quiz/${id}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    deleteQuizQuestion: async (id) => {
        const res = await axios.delete(`${API_URL}/quiz/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // ImageKit
    getImageKitAuth: async () => {
        const res = await axios.get(`${API_URL}/imagekit/auth`);
        return res.data;
    },

    // Contact
    submitContactForm: async (data) => {
        const res = await axios.post(`${API_URL}/contact/submit`, data);
        return res.data;
    },

    // Articles
    getArticles: async (params) => {
        const res = await axios.get(`${API_URL}/articles`, { params });
        return res.data;
    },
    getArticleById: async (id) => {
        const res = await axios.get(`${API_URL}/articles/${id}`);
        return res.data;
    },
    createArticle: async (data) => {
        const res = await axios.post(`${API_URL}/articles`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateArticle: async (id, data) => {
        const res = await axios.put(`${API_URL}/articles/${id}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    deleteArticle: async (id) => {
        const res = await axios.delete(`${API_URL}/articles/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // Config
    getConfig: async (key) => {
        const res = await axios.get(`${API_URL}/config/${key}`);
        return res.data;
    },
    updateConfig: async (key, data) => {
        const res = await axios.put(`${API_URL}/config/${key}`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Testimonials
    getTestimonials: async () => {
        const res = await axios.get(`${API_URL}/testimonials`);
        return res.data;
    },
    createTestimonial: async (data) => {
        const headers = getAuthHeader();
        if (data instanceof FormData) {
            headers["Content-Type"] = "multipart/form-data";
        }
        const res = await axios.post(`${API_URL}/testimonials`, data, { headers });
        return res.data;
    },
    updateTestimonial: async (id, data) => {
        const headers = getAuthHeader();
        if (data instanceof FormData) {
            headers["Content-Type"] = "multipart/form-data";
        }
        const res = await axios.put(`${API_URL}/testimonials/${id}`, data, { headers });
        return res.data;
    },
    deleteTestimonial: async (id) => {
        const res = await axios.delete(`${API_URL}/testimonials/${id}`, { headers: getAuthHeader() });
        return res.data;
    },

    // WhatsApp Communities
    getWhatsAppCommunities: async () => {
        const res = await axios.get(`${API_URL}/whatsapp-communities`);
        return res.data;
    },
    createWhatsAppCommunity: async (formData) => {
        const res = await axios.post(`${API_URL}/whatsapp-communities`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    updateWhatsAppCommunity: async (id, formData) => {
        const res = await axios.put(`${API_URL}/whatsapp-communities/${id}`, formData, {
            headers: { ...getAuthHeader(), "Content-Type": "multipart/form-data" }
        });
        return res.data;
    },
    deleteWhatsAppCommunity: async (id) => {
        const res = await axios.delete(`${API_URL}/whatsapp-communities/${id}`, { headers: getAuthHeader() });
        return res.data;
    },
    reorderWhatsAppCommunities: async (ids) => {
        const res = await axios.put(`${API_URL}/whatsapp-communities/reorder`, { ids }, { headers: getAuthHeader() });
        return res.data;
    },

    // Corporate Membership
    submitCorporateInquiry: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/inquiries`, data);
        return res.data;
    },
    getCorporateMembershipMe: async () => {
        const res = await axios.get(`${API_URL}/corporate/me`, { headers: getAuthHeader() });
        return res.data;
    },
    getCorporateDashboard: async () => {
        const res = await axios.get(`${API_URL}/corporate/dashboard`, { headers: getAuthHeader() });
        return res.data;
    },
    updateCorporateOrganisation: async (data) => {
        const res = await axios.put(`${API_URL}/corporate/organisation`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getCorporateRepresentatives: async () => {
        const res = await axios.get(`${API_URL}/corporate/representatives`, { headers: getAuthHeader() });
        return res.data;
    },
    inviteCorporateRepresentative: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/representatives`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateCorporateRepresentative: async (memberId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/representatives/${memberId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getCorporateOpportunities: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/opportunities`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getCorporateActivity: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/activity`, { headers: getAuthHeader(), params });
        return res.data;
    },
    createCorporateRequest: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/requests`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateCorporateRequest: async (requestId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/requests/${requestId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getCorporateTrainers: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/trainers`, { headers: getAuthHeader(), params });
        return res.data;
    },
    submitCorporateTrainerHireRequest: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/trainers/hire-request`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getCorporateDirectory: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/directory`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getCorporateNetworking: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/networking`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getMyCorporateConnections: async () => {
        const res = await axios.get(`${API_URL}/corporate/connections`, { headers: getAuthHeader() });
        return res.data;
    },
    createCorporateConnectionRequest: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/connections`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminConnectionRequests: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/admin/connections`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminConnectionRequest: async (connId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/admin/connections/${connId}`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Super-Admin Corporate Membership Management
    getAdminCorporateInquiries: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/admin/inquiries`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminCorporateInquiry: async (inquiryId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/admin/inquiries/${inquiryId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    onboardCorporateInquiry: async (inquiryId, data) => {
        const res = await axios.post(`${API_URL}/corporate/admin/inquiries/${inquiryId}/onboard`, data, { headers: getAuthHeader() });
        return res.data;
    },
    createAdminOrganisation: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/admin/organisations`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminOrganisations: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/admin/organisations`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminOrganisation: async (orgId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/admin/organisations/${orgId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminCorporateRequests: async (params = {}) => {
        const res = await axios.get(`${API_URL}/corporate/admin/requests`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminCorporateRequest: async (requestId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/admin/requests/${requestId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminCorporateOpportunities: async () => {
        const res = await axios.get(`${API_URL}/corporate/admin/opportunities`, { headers: getAuthHeader() });
        return res.data;
    },
    createAdminCorporateOpportunity: async (data) => {
        const res = await axios.post(`${API_URL}/corporate/admin/opportunities`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateAdminCorporateOpportunity: async (oppId, data) => {
        const res = await axios.patch(`${API_URL}/corporate/admin/opportunities/${oppId}`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Corporate Trainers Network (Phase 1)
    getPublicTrainers: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/public`, { params });
        return res.data;
    },
    getDirectoryTrainers: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/directory`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getPublicTrainerById: async (id) => {
        const res = await axios.get(`${API_URL}/trainers/public/${id}`);
        return res.data;
    },
    getMyTrainerProfile: async () => {
        const res = await axios.get(`${API_URL}/trainers/me`, { headers: getAuthHeader() });
        return res.data;
    },
    submitTrainerOnboarding: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/onboarding`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateMyTrainerProfile: async (data) => {
        const res = await axios.put(`${API_URL}/trainers/profile`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getTrainerNetwork: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/network`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getTrainerSpeakingApplications: async () => {
        const res = await axios.get(`${API_URL}/trainers/speaking-applications`, { headers: getAuthHeader() });
        return res.data;
    },
    createTrainerSpeakingApplication: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/speaking-applications`, data, { headers: getAuthHeader() });
        return res.data;
    },

    // Corporate Trainers Network (Phase 3 Marketplace & Admin/Committee Controls)
    submitTrainingRequirement: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/requirements`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getOpenTrainerOpportunities: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/opportunities`, { headers: getAuthHeader(), params });
        return res.data;
    },
    getMyAssignmentApplications: async () => {
        const res = await axios.get(`${API_URL}/trainers/my-applications`, { headers: getAuthHeader() });
        return res.data;
    },
    applyToTrainerOpportunity: async (requirementId, data) => {
        const res = await axios.post(`${API_URL}/trainers/opportunities/${requirementId}/apply`, data, { headers: getAuthHeader() });
        return res.data;
    },
    submitTrainerDashboardHireRequest: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/hire-request`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminTrainerProfiles: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/admin/profiles`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminTrainerProfile: async (trainerId, data) => {
        const res = await axios.patch(`${API_URL}/trainers/admin/profiles/${trainerId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminTrainingRequirements: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/admin/requirements`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminTrainingRequirement: async (reqId, data) => {
        const res = await axios.patch(`${API_URL}/trainers/admin/requirements/${reqId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateAdminAssignmentApplication: async (appId, data) => {
        const res = await axios.patch(`${API_URL}/trainers/admin/applications/${appId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    getAdminTrainerSpeakingApplications: async (params = {}) => {
        const res = await axios.get(`${API_URL}/trainers/admin/speaking-applications`, { headers: getAuthHeader(), params });
        return res.data;
    },
    updateAdminTrainerSpeakingApplication: async (appId, data) => {
        const res = await axios.patch(`${API_URL}/trainers/admin/speaking-applications/${appId}`, data, { headers: getAuthHeader() });
        return res.data;
    },
    updateTrainerPrivacySettings: async (data) => {
        const res = await axios.patch(`${API_URL}/trainers/privacy`, data, { headers: getAuthHeader() });
        return res.data;
    },
    withdrawTrainerApplication: async () => {
        const res = await axios.post(`${API_URL}/trainers/withdraw`, {}, { headers: getAuthHeader() });
        return res.data;
    },
    deleteTrainerAccount: async () => {
        const res = await axios.delete(`${API_URL}/trainers/account`, { headers: getAuthHeader() });
        return res.data;
    },

    // Form-First Pre-OTP Registration, Account Deletion & DPDP Ledger
    checkEmailExists: async (email) => {
        const res = await axios.post(`${API_URL}/auth/check-email`, { email });
        return res.data;
    },
    sendIndividualPreOtp: async (data) => {
        const res = await axios.post(`${API_URL}/auth/individual-pre-otp`, data);
        return res.data;
    },
    registerIndividualWithOtp: async (data) => {
        const res = await axios.post(`${API_URL}/auth/individual-register`, data);
        return res.data;
    },
    sendTrainerPreOtp: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/pre-otp`, data);
        return res.data;
    },
    registerTrainerWithOtp: async (data) => {
        const res = await axios.post(`${API_URL}/trainers/register-with-otp`, data);
        return res.data;
    },
    requestAccountDeletionOtp: async () => {
        const res = await axios.post(`${API_URL}/auth/request-delete-otp`, {}, { headers: getAuthHeader() });
        return res.data;
    },
    deleteMyAccount: async (data) => {
        const res = await axios.delete(`${API_URL}/auth/account`, { headers: getAuthHeader(), data });
        return res.data;
    },
    getAdminDpdpConsents: async (params = {}) => {
        const res = await axios.get(`${API_URL}/dpdp/admin/consents`, { headers: getAuthHeader(), params });
        return res.data;
    },
    exportAdminDpdpMarketing: async (params = {}) => {
        const res = await axios.get(`${API_URL}/dpdp/admin/export`, { headers: getAuthHeader(), params });
        return res.data;
    },
};
