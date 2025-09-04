import { heroService, type HeroSlide, type HeroSlideInput } from '../../../main/services/heroService';

// Re-export the main hero service for admin use
export const heroAdminService = {
  // Use the admin-specific methods from the main service
  getAllSlides: heroService.getAllSlides,
  getSlideById: heroService.getSlideById,
  createSlide: heroService.createSlide,
  updateSlide: heroService.updateSlide,
  toggleSlideStatus: heroService.toggleSlideStatus,
  updateSlideOrder: heroService.updateSlideOrder,
  deleteSlide: heroService.deleteSlide,
  
  // Also include the public method for reference
  getActiveSlides: heroService.getActiveSlides,
};

export { type HeroSlide, type HeroSlideInput };
export default heroAdminService;