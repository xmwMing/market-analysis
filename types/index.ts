export type Platform = 'AMAZON' | 'TIKTOK';

export interface GlobalProduct {
  id: string;
  platform: Platform;
  title: string;
  image: string;
  price: string;
  link: string;
  
  primaryMetric: {
    label: string;
    value: number | string;
    type: 'REVIEW_COUNT' | 'SALES_COUNT';
    color?: 'green' | 'red' | 'gray'; 
  };

  secondaryMetric: {
    label: string;
    value: string;
  };

  tags: string[];
  rank?: number;
}

export interface CategoryOption {
  id: string;
  name: string;
  icon: string;
}
