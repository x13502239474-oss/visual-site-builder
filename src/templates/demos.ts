import type { SiteProject } from '../types/site';
import { createProjectFromTemplate } from './catalog';

/**
 * 6 preloaded ready-to-edit demo projects (all fictional demonstration data, no real personal numbers or copyrighted logos).
 */
export function createDemoProjects(): SiteProject[] {
  const now = Date.now();

  const p1 = createProjectFromTemplate('windows-doors', '【演示】佛山门窗定制企业', true);
  p1.id = 'demo_foshan_windows';
  p1.description = '虚构示例：佛山断桥铝系统门窗源头厂官网，含产品库、毫米/米面积报价计算器与在线询价。';
  p1.createdAt = now - 600000;
  p1.updatedAt = now - 10000;

  const p2 = createProjectFromTemplate('whole-house', '【演示】全屋定制家具工厂', true);
  p2.id = 'demo_whole_house';
  p2.description = '虚构示例：ENF 环保全屋定制工厂展示站，含瀑布流空间画廊、衣柜橱柜详情与投影报价测算。';
  p2.createdAt = now - 500000;
  p2.updatedAt = now - 20000;

  const p3 = createProjectFromTemplate('designer-portfolio', '【演示】室内设计师个人主页', true);
  p3.id = 'demo_designer_home';
  p3.description = '虚构示例：极简黑白美学室内设计师作品集，突出全案项目案例与预约设计沟通。';
  p3.createdAt = now - 400000;
  p3.updatedAt = now - 30000;

  const p4 = createProjectFromTemplate('product-showcase', '【演示】产品展示与询价网站', true);
  p4.id = 'demo_product_inquiry';
  p4.description = '虚构示例：支持分类筛选、关键词搜索、产品弹窗放大与一键带入询价的产品目录站。';
  p4.createdAt = now - 300000;
  p4.updatedAt = now - 40000;

  const p5 = createProjectFromTemplate('personal-vcard', '【演示】个人电子名片', true);
  p5.id = 'demo_personal_vcard';
  p5.description = '虚构示例：手机端一屏直达的个人电子名片，支持一键复制微信号、扫码与直拨电话。';
  p5.createdAt = now - 200000;
  p5.updatedAt = now - 50000;

  const p6 = createProjectFromTemplate('event-promo', '【演示】活动宣传报名页面', true);
  p6.id = 'demo_event_signup';
  p6.description = '虚构示例：行业峰会暨新品发布会活动宣传页，含时间线议程与参会报名信息生成器。';
  p6.createdAt = now - 100000;
  p6.updatedAt = now - 60000;

  return [p1, p2, p3, p4, p5, p6];
}
