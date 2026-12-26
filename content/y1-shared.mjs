/* مقاسات وأسماء مشتركة لكتب الفرقة الأولى، الترم الأول */
import { homedir } from 'node:os';
import { join } from 'node:path';
export const series = 'شرح منهج علوم إدارية · الفرقة الأولى · الترم الأول';
export const out = (folder) => join(homedir(), 'Downloads', 'فرقة اولي', 'ترم اول', folder, 'remake', "pdf's");
export const css = (full, big = true) => '.toc a{padding:1.1mm 0;font-size:10.3pt}.toc h1{margin-bottom:4mm}.toc .how{margin-top:4mm;padding:4mm 5mm;font-size:9.3pt;line-height:1.6}.fig{margin:1mm auto 0;max-width:118mm}.chapter>.box:not(:has(table)):not(.long){display:inline-block;width:100%;box-sizing:border-box;vertical-align:top}' + (full
  ? 'body{font-size:9.9pt;line-height:1.7}h2{font-size:13.8pt;margin-top:6mm!important}h3{font-size:11pt;margin-top:3.2mm!important}.chapter>*+*{margin-top:2.4mm}td{padding:1.3mm 2.4mm}th{padding:1.5mm 2.4mm}.box{padding:3mm 4mm 3.2mm}'
  : `.box.mine>strong,.box.trap>strong{float:right;margin:0 0 0 2.5mm}.box.mine>*+*,.box.trap>*+*{margin-top:0}.fig{max-width:82mm}.pair{max-width:112mm;margin-inline:auto}${big ? 'body{font-size:9.8pt;line-height:1.6}h2{font-size:13pt;margin-top:3.8mm!important}.chapter>*+*{margin-top:1.9mm}td{padding:.95mm 2.4mm}th{padding:1.05mm 2.4mm}.box{padding:2.2mm 3.6mm 2.4mm}.box.def p{font-size:9.9pt;line-height:1.65}.box.law p{font-size:10.4pt;line-height:1.6}.tree{font-size:9pt;line-height:1.4}' : ''}`);
