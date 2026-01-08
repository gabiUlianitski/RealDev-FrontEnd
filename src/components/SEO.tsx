import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
}

export function SEO({ 
  title = 'MoCap - Construction Monitoring & Capital Platform',
  description = 'Connect developers, investors and brokers around real-estate development projects in Germany. Real-time monitoring of project progress, budget, sales and capital structure.',
  keywords = 'construction monitoring, real estate development, Germany, investment platform, capital structure, project management',
  canonical,
}: SEOProps) {
  const fullTitle = title.includes('MoCap') ? title : `${title} | MoCap`;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
}
