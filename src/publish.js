import {escape} from './markdown.js'

export function feed(config,pages) {
  const items = [...pages].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt) || a.route.localeCompare(b.route))
  const home = new URL(config.base,config.site).href
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'+
    '<title>'+escape(config.title)+'</title><link>'+escape(home)+'</link><description>'+escape(config.description || config.title)+'</description>'+
    '<atom:link rel="self" type="application/rss+xml" href="'+escape(new URL('rss.xml',home).href)+'"/>'+
    items.map(p=>'<item><title>'+escape(p.title)+'</title><link>'+escape(p.canonical)+'</link><guid>'+escape(p.canonical)+'</guid><description>'+escape(p.description || p.title)+'</description><pubDate>'+new Date(p.updatedAt).toUTCString()+'</pubDate><category>'+escape(p.locale)+'</category></item>').join('\n')+
    '</channel></rss>\n'
}

