const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export interface HeroSectionData {
  id?: string;
  title: string;
  subtitle: string;
  backgroundImage: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

class HeroSectionService {
  async getActiveHeroSection(): Promise<HeroSectionData | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/blog-hero/active`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null; // No active hero section found
        }
        throw new Error(`Failed to fetch hero section: ${response.statusText}`);
      }

      const data = await response.json();
      const heroData = data.data || data;

      // Ensure background image has full URL if it's a relative path
      if (heroData && heroData.backgroundImage && heroData.backgroundImage.startsWith('/uploads/')) {
        heroData.backgroundImage = `${API_BASE_URL}${heroData.backgroundImage}`;
      }

      return heroData;
    } catch (error) {
      console.error('Error fetching hero section:', error);
      throw error;
    }
  }

}

// Export a singleton instance
export const heroSectionService = new HeroSectionService();