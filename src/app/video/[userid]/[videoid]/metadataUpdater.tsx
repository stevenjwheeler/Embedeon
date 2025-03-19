'use client';

import { useEffect } from 'react';

interface MetadataUpdaterProps {
  title: string;
  description: string;
  videoUrl: string;
  oEmbedUrl: string;
}

export default function MetadataUpdater({ title, description, videoUrl, oEmbedUrl }: MetadataUpdaterProps) {
  useEffect(() => {
    document.title = title;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
      descriptionMeta.setAttribute('content', description);
    } else {
      const newDescriptionMeta = document.createElement('meta');
      newDescriptionMeta.name = 'description';
      newDescriptionMeta.content = description;
      document.head.appendChild(newDescriptionMeta);
    }

    // Update or create Open Graph meta tags
    const updateMetaTag = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`);
      if (meta) {
        meta.setAttribute('content', content);
      } else {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        meta.setAttribute('content', content);
        document.head.appendChild(meta);
      }
    };

    updateMetaTag('og:title', title);
    updateMetaTag('og:description', description);
    updateMetaTag('og:url', videoUrl);
    updateMetaTag('og:site_name', 'Embedeon');
    updateMetaTag('og:type', 'video.other');
    updateMetaTag('og:image', '/logo.png');
    updateMetaTag('og:image:width', '800');
    updateMetaTag('og:image:height', '600');
    updateMetaTag('og:image:alt', 'Embedeon Video');

    // Update or create alternate meta tags for oEmbed
    const updateAlternateMetaTag = (type: string, href: string) => {
      let link = document.querySelector(`link[type="${type}"]`);
      if (link) {
        link.setAttribute('href', href);
      } else {
        link = document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('type', type);
        link.setAttribute('href', href);
        document.head.appendChild(link);
      }
    };

    updateAlternateMetaTag('application/json+oembed', oEmbedUrl);
    updateAlternateMetaTag('text/json+oembed', oEmbedUrl);
    updateAlternateMetaTag('application/xml+oembed', `${oEmbedUrl}&format=xml`);
    updateAlternateMetaTag('text/xml+oembed', `${oEmbedUrl}&format=xml`);
  }, [title, description, videoUrl, oEmbedUrl]);

  return null;
}