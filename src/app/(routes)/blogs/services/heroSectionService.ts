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
      return data.data || data;
    } catch (error) {
      console.error('Error fetching hero section:', error);
      throw error;
    }
  }

  async getDefaultHeroSection(): HeroSectionData {
    return {
      title: 'OUR COMMUNITY',
      subtitle: 'Join thousands of fitness enthusiasts sharing their journey, tips, and transformations',
      backgroundImage: '/images/hero.svg',
      primaryButtonText: 'Explore Stories',
      primaryButtonLink: '#featured',
      secondaryButtonText: 'Training Guides',
      secondaryButtonLink: '#guides',
      isActive: true,
    };
  }
}

// Export a singleton instance
export const heroSectionService = new HeroSectionService();