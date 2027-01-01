import address from './site-address.json'

/** The site's host and origin. Every absolute address the site writes comes from here. */
export const SITE_HOST = address.host
export const SITE_URL = `https://${address.host}`
