/* batch F：修补与登记
 * 1) 补 camps.sources.dimitrov（1935 截面引用了它，但此前只登记在顶层 sources，导致图例出处缺链）
 * 2) 登记新国家键（供事件/组织检索与地球定位使用）
 * 幂等。
 */
const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, '..', '..', 'data', 'international', 'atlas.json');
const a = JSON.parse(fs.readFileSync(p, 'utf8'));

/* 1. dimitrov -> camps.sources */
if (!a.camps.sources.dimitrov) {
  const top = a.sources.dimitrov;
  a.camps.sources.dimitrov = top
    ? { title: top.title, url: top.url, kind: top.kind, date: top.date }
    : {
        title: '季米特洛夫：共产国际七大报告',
        url: 'https://www.marxists.org/reference/archive/dimitrov/works/1935/08_02.htm',
        kind: '历史原文',
        date: '1935-08-02'
      };
}

/* 2. 新国家键 */
const newCountries = {
  USA: ['美国', '北美洲', [-98, 39]],
  HUN: ['匈牙利', '欧洲', [19.5, 47]],
  SRB: ['塞尔维亚／历史南斯拉夫', '欧洲', [20.8, 44]],
  PRK: ['朝鲜', '亚洲', [127, 40]],
  CHL: ['智利', '南美洲', [-71, -33]],
  GRC: ['希腊', '欧洲', [22, 39]],
  BRA: ['巴西', '南美洲', [-51, -10]],
  LKA: ['斯里兰卡', '亚洲', [80.7, 7.6]],
  PSE: ['巴勒斯坦', '亚洲', [35.2, 31.9]],
  IRN: ['伊朗', '亚洲', [53, 32]],
  LBN: ['黎巴嫩', '亚洲', [35.8, 33.9]],
  UKR: ['乌克兰', '欧洲', [31, 49]],
  EGY: ['埃及', '非洲', [30, 27]]
};
for (const [k, v] of Object.entries(newCountries)) {
  if (!a.countries[k]) a.countries[k] = v;
}

a.updatedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(p, JSON.stringify(a));
console.log('batch F done. countries:', Object.keys(a.countries).length, 'campSources:', Object.keys(a.camps.sources).length);
