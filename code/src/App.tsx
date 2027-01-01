import { useEffect, useRef, useState, type ReactNode } from 'react'
import { allergens, categories, dateKey, dateLabel, daysLeft, emptyFood, emptyProfile, foodGroups, growth, parseDay, parseLabel, recommend, samples, shift, status, type Food, type Profile, type Recipe } from './kindee'

const assets = '/assets'
const paths = {
  Home: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9', Fridge: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 10h14M8 6v1m0 7v3',
  Expiry: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'My Goal': 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7', x: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14', search: 'm21 21-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', camera: 'M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  leaf: 'M4 20c4-5 7-8 13-11M5 16C2 7 10 4 21 4c-1 10-5 16-13 14', bowl: 'M3 11h18a9 9 0 0 1-18 0Zm5 10h8M8 7l1-3m5 3 1-3', edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4',
}
type IconName = keyof typeof paths
type Lang = 'th' | 'en' | 'zh'
const tabs = ['Home', 'Fridge', 'Expiry', 'My Goal'] as const
type Tab = typeof tabs[number]
const field = 'min-h-12 w-full min-w-0 rounded-[15px] border border-[#dccb7d] bg-[#fff1b0] px-3 py-2.5 text-[15px] text-pine placeholder:text-[#645c3b]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] bg-leaf px-4 py-2 font-semibold text-cream hover:bg-pine'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] border border-[#b4c8aa] bg-paper px-4 py-2 font-semibold text-pine hover:bg-cream'
const panel = 'rounded-[20px] bg-leaf text-cream'
const box = 'rounded-[20px] border border-[#e2cb76] bg-paper'

const i18n = {
  th: {
    locale: 'th-TH',
    sub: 'กินดี · กินให้คุ้ม',
    tap: 'แตะตรงไหนก็ได้เพื่อเริ่มต้น',
    profileSub: 'กรอกข้อมูลของคุณแล้วกด Next เพื่อเข้าใช้งาน',
    next: 'Next',
    settings: 'ตั้งค่า',
    lang: 'ภาษา',
    music: 'เพลงประกอบ',
    on: 'เปิดอยู่',
    off: 'ปิดอยู่',
    close: 'ปิด',
    saved: 'บันทึกข้อมูลแล้ว',
    savedItem: 'บันทึกรายการแล้ว',
    deletedItem: 'ลบรายการแล้ว',
    nav: { Home: 'หน้าแรก', Fridge: 'ตู้เย็น', Expiry: 'หมดอายุ', 'My Goal': 'เป้าหมาย' },
    planTip: 'วางแผนมื้อถัดไป ใช้ของในตู้ก่อน',
    morning: 'Good morning !',
    afternoon: 'Good afternoon !',
    evening: 'Good evening !',
    eatQ: 'What do you want to eat today ?',
    prevWeek: 'สัปดาห์ก่อน',
    nextWeek: 'สัปดาห์ถัดไป',
    todayBtn: 'วันนี้',
    viewAll: 'ดูทั้งหมด',
    noSoon: 'ไม่มีของที่ใกล้หมดอายุใน 5 วันข้างหน้า',
    todayMenu: 'Today’s Menu',
    menuSub: 'เลือกจากของในตู้ที่ควรใช้ก่อน',
    setAllergy: 'ตั้งค่าอาหารที่แพ้',
    pastDayNote: 'เลือกวันย้อนหลังอยู่ เมนูด้านล่างอ้างอิงวัตถุดิบที่ใช้ได้วันนี้',
    useFirst: 'ใช้{name}ก่อน',
    noRecipe: 'ยังไม่มีเมนูที่ตรงกับวัตถุดิบและข้อมูลการแพ้ ลองเพิ่มวัตถุดิบหรือตรวจสอบโปรไฟล์',
    menuWarn: 'แนะนำตามวัตถุดิบและการแพ้ที่บันทึกไว้ ควรอ่านฉลากและตรวจการปนเปื้อนก่อนปรุงเสมอ',
    fridgeSub: 'ตู้เย็นของฉัน · {n} รายการ',
    searchPh: 'ค้นหาชื่ออาหารหรือยี่ห้อ',
    searchLabel: 'ค้นหาอาหาร',
    scanFood: 'Scan Food',
    addItem: 'เพิ่มรายการ',
    category: 'หมวดหมู่',
    allCategories: 'ทุกหมวดหมู่',
    expLabel: 'หมดอายุ',
    noKcal: 'ไม่ระบุแคลอรี',
    noCatItems: 'ไม่พบรายการในหมวดนี้',
    expirySub: 'เช็กวันหมดอายุ แล้วเลือกใช้ของที่อยู่ได้ไม่นานก่อน',
    filters: { all: 'ทั้งหมด', soon: 'ใกล้หมดอายุ', check: 'ควรตรวจเร็ว ๆ นี้', good: 'ยังมีเวลา', expired: 'หมดอายุแล้ว', unknown: 'ไม่ระบุวัน' },
    expGroupUpcoming: 'วันหมดอายุที่กำลังจะมาถึง',
    expGroupExpired: 'หมดอายุแล้ว · ไม่แนะนำให้ใช้',
    expGroupUnknown: 'ยังไม่ระบุวันหมดอายุ',
    noFilterItems: 'ไม่มีรายการสำหรับตัวกรองนี้',
    goalSub: 'เป้าหมายสุขภาพและความชอบของคุณ',
    ageText: 'อายุ {n} ปี',
    noAge: 'ยังไม่ได้ระบุอายุ',
    notSpecified: 'ยังไม่ระบุ',
    editProfile: 'แก้ไขโปรไฟล์',
    saveProfile: 'บันทึกโปรไฟล์',
    cancel: 'ยกเลิก',
    nameLabel: 'ชื่อเล่น',
    namePh: 'เช่น เอ, บี',
    birthLabel: 'วันเกิด (คำนวณอายุ)',
    sexLabel: 'เพศสำหรับกราฟการเติบโต',
    sexChoose: 'เลือกเพศ',
    female: 'หญิง',
    male: 'ชาย',
    unspecified: 'ไม่ระบุ',
    activityLabel: 'ระดับกิจกรรม',
    activityChoose: 'เลือกระดับ',
    weightLabel: 'น้ำหนัก (กก.)',
    heightLabel: 'ส่วนสูง (ซม.)',
    likesLabel: 'อาหารที่ชอบ',
    dislikesLabel: 'อาหารที่ไม่ชอบ',
    goalLabel: 'เป้าหมายสุขภาพ',
    allergyLabel: 'อาหารที่แพ้',
    otherAllergyLabel: 'แพ้อาหารอื่น ๆ (คั่นด้วยจุลภาค)',
    allergyNote: 'หากระบบไม่รู้จักรายการแพ้ที่ระบุ ระบบจะไม่แนะนำเมนูเพื่อความปลอดภัย',
    eatAll5: 'Eat all 5',
    eatAll5Desc: 'กินให้ครบ 5 หมู่และหลากหลายตลอดวัน เลือกอาหารที่ไม่แพ้ ดื่มน้ำเปล่า และกินให้เพียงพอกับความหิวและกิจกรรม',
    teenTitle: 'การเติบโตในวัยรุ่น',
    teenBand: 'ส่วนสูงตามอายุ: {band} เทียบกับกราฟอ้างอิง CDC ตามอายุและเพศ เป็นค่าประมาณ ไม่ใช่การวินิจฉัย ควรดูแนวโน้มจากหลายครั้งร่วมกับบุคลากรสุขภาพ',
    teenNeed: 'ระบุส่วนสูงและเพศเพื่อดูช่วงเปอร์เซ็นไทล์ส่วนสูงตามอายุ',
    teenRange: 'สำหรับอายุ 10–19 ปี ใช้กราฟส่วนสูงตามอายุและเพศเมื่อกรอกข้อมูลครบ',
    noBmi: 'ไม่ใช้ BMI ผู้ใหญ่ และไม่ตั้งเป้าจำกัดแคลอรีอัตโนมัติ',
    cdcLink: 'แหล่งข้อมูล: CDC Growth Charts',
    localNote: 'ข้อมูลตัวอย่างบันทึกในเบราว์เซอร์นี้เท่านั้น ไม่แนะนำให้ใช้กับข้อมูลส่วนตัวจริงในตัวอย่าง',
    kcalPerServing: 'ประมาณ {kcal} kcal ต่อที่ · {min} นาที',
    ingredients: 'Ingredients',
    howToCook: 'How to cook',
    recipeWarn: 'ตรวจฉลากทุกชิ้นและหลีกเลี่ยงการปนเปื้อนจากอาหารที่แพ้',
    scanHint: 'วางฉลากให้ชัดและอยู่ในแสงสว่าง',
    takePhoto: 'ถ่ายฉลาก',
    uploadPhoto: 'อัปโหลดรูป',
    scanDefault: 'รองรับ OCR ภาษาไทยและอังกฤษ ประมวลผลรูปในเบราว์เซอร์',
    scanTextLabel: 'ข้อความจากฉลาก',
    scanCheckBtn: 'ตรวจสอบและแก้ไขข้อมูล',
    manualBtn: 'กรอกข้อมูลเอง',
    scanSizeErr: 'กรุณาเลือกรูปภาพขนาดไม่เกิน 12 MB',
    scanLoading: 'กำลังโหลดตัวอ่านฉลาก…',
    scanReading: 'กำลังอ่านฉลาก {p}%',
    scanDone: 'อ่านฉลากแล้ว โปรดตรวจสอบข้อความและข้อมูลก่อนบันทึก',
    scanEmpty: 'ไม่พบข้อความที่อ่านได้ ลองถ่ายอีกครั้งหรือกรอกเอง',
    scanFail: 'ไม่สามารถอ่านฉลากได้ ลองถ่ายใหม่หรือกรอกข้อมูลเอง',
    editIng: 'Edit Ingredient',
    addIng: 'Add Ingredient',
    foodName: 'ชื่ออาหาร',
    brand: 'ยี่ห้อ',
    kcal: 'Calories (kcal)',
    serving: 'ปริมาณต่อหน่วย',
    servingPh: 'เช่น 100 กรัม',
    expDate: 'วันหมดอายุ',
    saveItem: 'บันทึกรายการ',
    deleteItem: 'ลบรายการ',
    confirmDeleteQ: 'ต้องการลบ {name} ออกจากตู้เย็นหรือไม่?',
    confirmDeleteBtn: 'ยืนยันการลบ',
  },
  en: {
    locale: 'en-US',
    sub: 'Eat well · Save well',
    tap: 'Tap anywhere to start',
    profileSub: 'Fill in your info and tap Next to continue',
    next: 'Next',
    settings: 'Settings',
    lang: 'Language',
    music: 'Background Music',
    on: 'On',
    off: 'Off',
    close: 'Close',
    saved: 'Saved',
    savedItem: 'Item saved',
    deletedItem: 'Item deleted',
    nav: { Home: 'Home', Fridge: 'Fridge', Expiry: 'Expiry', 'My Goal': 'My Goal' },
    planTip: 'Plan your next meal using what you have',
    morning: 'Good morning !',
    afternoon: 'Good afternoon !',
    evening: 'Good evening !',
    eatQ: 'What do you want to eat today ?',
    prevWeek: 'Previous week',
    nextWeek: 'Next week',
    todayBtn: 'Today',
    viewAll: 'View all',
    noSoon: 'No items expiring in the next 5 days',
    todayMenu: 'Today’s Menu',
    menuSub: 'Picked from ingredients to use first',
    setAllergy: 'Set allergies',
    pastDayNote: 'Viewing a past day. Menu below uses today’s available ingredients.',
    useFirst: 'Use {name} first',
    noRecipe: 'No matching recipes for your ingredients and allergies. Try adding items or updating your profile.',
    menuWarn: 'Suggested based on saved ingredients and allergies. Always check labels and cross-contamination.',
    fridgeSub: 'My Fridge · {n} items',
    searchPh: 'Search food name or brand',
    searchLabel: 'Search food',
    scanFood: 'Scan Food',
    addItem: 'Add Item',
    category: 'Category',
    allCategories: 'All categories',
    expLabel: 'Expires',
    noKcal: 'No calories listed',
    noCatItems: 'No items in this category',
    expirySub: 'Check expiry dates and use items sooner',
    filters: { all: 'All', soon: 'Expiring soon', check: 'Check soon', good: 'Still good', expired: 'Expired', unknown: 'No date' },
    expGroupUpcoming: 'Upcoming expiry dates',
    expGroupExpired: 'Expired · Not recommended',
    expGroupUnknown: 'No expiry date set',
    noFilterItems: 'No items match this filter',
    goalSub: 'Your health goals and preferences',
    ageText: 'Age {n}',
    noAge: 'Age not set',
    notSpecified: 'Not set',
    editProfile: 'Edit Profile',
    saveProfile: 'Save Profile',
    cancel: 'Cancel',
    nameLabel: 'Nickname',
    namePh: 'e.g. Alex, Bee',
    birthLabel: 'Birth date (for age)',
    sexLabel: 'Sex (for growth chart)',
    sexChoose: 'Select sex',
    female: 'Female',
    male: 'Male',
    unspecified: 'Unspecified',
    activityLabel: 'Activity level',
    activityChoose: 'Select level',
    weightLabel: 'Weight (kg)',
    heightLabel: 'Height (cm)',
    likesLabel: 'Favorite foods',
    dislikesLabel: 'Disliked foods',
    goalLabel: 'Health goal',
    allergyLabel: 'Allergies',
    otherAllergyLabel: 'Other allergies (comma separated)',
    allergyNote: 'Unknown allergies prevent meal suggestions for your safety.',
    eatAll5: 'Eat all 5',
    eatAll5Desc: 'Eat a variety from all 5 food groups, avoid allergens, drink water, and eat enough for your activity.',
    teenTitle: 'Teen Growth',
    teenBand: 'Height-for-age: {band} compared with CDC reference charts. Estimate only, not a diagnosis.',
    teenNeed: 'Enter height and sex to see height-for-age percentile range.',
    teenRange: 'For ages 10–19 using height-for-age charts when complete.',
    noBmi: 'No adult BMI or automatic calorie restriction.',
    cdcLink: 'Source: CDC Growth Charts',
    localNote: 'Sample data is stored locally in this browser only.',
    kcalPerServing: 'Approx. {kcal} kcal / serving · {min} min',
    ingredients: 'Ingredients',
    howToCook: 'How to cook',
    recipeWarn: 'Check all labels and avoid allergen cross-contamination.',
    scanHint: 'Hold the label clearly in good lighting',
    takePhoto: 'Take Photo',
    uploadPhoto: 'Upload Image',
    scanDefault: 'Supports Thai & English OCR processed in your browser',
    scanTextLabel: 'Text from label',
    scanCheckBtn: 'Review & edit info',
    manualBtn: 'Enter manually',
    scanSizeErr: 'Please choose an image under 12 MB',
    scanLoading: 'Loading label scanner…',
    scanReading: 'Reading label {p}%',
    scanDone: 'Label read. Please verify before saving.',
    scanEmpty: 'No readable text found. Try again or enter manually.',
    scanFail: 'Could not read label. Try again or enter manually.',
    editIng: 'Edit Ingredient',
    addIng: 'Add Ingredient',
    foodName: 'Food name',
    brand: 'Brand',
    kcal: 'Calories (kcal)',
    serving: 'Serving size',
    servingPh: 'e.g. 100 g',
    expDate: 'Expiry date',
    saveItem: 'Save item',
    deleteItem: 'Delete item',
    confirmDeleteQ: 'Remove {name} from your fridge?',
    confirmDeleteBtn: 'Confirm delete',
  },
  zh: {
    locale: 'zh-CN',
    sub: '吃得好 · 省得好',
    tap: '点击任意位置开始',
    profileSub: '填写您的资料后点击下一步继续',
    next: '下一步',
    settings: '设置',
    lang: '语言',
    music: '背景音乐',
    on: '已开启',
    off: '已关闭',
    close: '关闭',
    saved: '已保存',
    savedItem: '已保存食材',
    deletedItem: '已删除食材',
    nav: { Home: '首页', Fridge: '冰箱', Expiry: '过期', 'My Goal': '目标' },
    planTip: '先用冰箱里的食材规划下一餐',
    morning: '早上好！',
    afternoon: '下午好！',
    evening: '晚上好！',
    eatQ: '今天想吃什么？',
    prevWeek: '上一周',
    nextWeek: '下一周',
    todayBtn: '今天',
    viewAll: '查看全部',
    noSoon: '未来5天内没有即将过期的食材',
    todayMenu: '今日菜单',
    menuSub: '优先使用快过期的食材',
    setAllergy: '设置过敏原',
    pastDayNote: '正在查看过去的日期，下方菜单基于今天的可用食材。',
    useFirst: '优先使用{name}',
    noRecipe: '没有符合当前食材和过敏信息的菜谱，请尝试添加食材或更新资料。',
    menuWarn: '根据已保存的食材和过敏信息推荐，烹饪前请务必检查标签。',
    fridgeSub: '我的冰箱 · {n} 项',
    searchPh: '搜索食材名称或品牌',
    searchLabel: '搜索食材',
    scanFood: '扫描食材',
    addItem: '添加食材',
    category: '分类',
    allCategories: '全部分类',
    expLabel: '过期',
    noKcal: '未标注热量',
    noCatItems: '该分类下暂无食材',
    expirySub: '检查保质期，优先使用临期食材',
    filters: { all: '全部', soon: '即将过期', check: '尽快检查', good: '还很新鲜', expired: '已过期', unknown: '未填日期' },
    expGroupUpcoming: '即将到期的食材',
    expGroupExpired: '已过期 · 不建议使用',
    expGroupUnknown: '未标注过期日期',
    noFilterItems: '没有符合此筛选条件的食材',
    goalSub: '您的健康目标与饮食偏好',
    ageText: '{n} 岁',
    noAge: '未填写年龄',
    notSpecified: '未填写',
    editProfile: '编辑资料',
    saveProfile: '保存资料',
    cancel: '取消',
    nameLabel: '昵称',
    namePh: '例如：小明',
    birthLabel: '出生日期（计算年龄）',
    sexLabel: '性别（用于生长曲线）',
    sexChoose: '选择性别',
    female: '女',
    male: '男',
    unspecified: '不指定',
    activityLabel: '活动水平',
    activityChoose: '选择水平',
    weightLabel: '体重（公斤）',
    heightLabel: '身高（厘米）',
    likesLabel: '喜欢的食物',
    dislikesLabel: '不喜欢的食物',
    goalLabel: '健康目标',
    allergyLabel: '过敏食材',
    otherAllergyLabel: '其他过敏食材（用逗号分隔）',
    allergyNote: '为了安全，如果系统无法识别您填写的过敏食材，将暂停推荐菜单。',
    eatAll5: '均衡五类食物',
    eatAll5Desc: '每天摄取多样化的五类食物，避开过敏原，多喝水并保持充足营养。',
    teenTitle: '青少年成长',
    teenBand: '身高年龄百分位：{band}（参考 CDC 图表，仅供参考，非医疗诊断）',
    teenNeed: '请填写身高和性别以查看身高年龄百分位。',
    teenRange: '适用于 10–19 岁青少年。',
    noBmi: '不使用成人 BMI，也不自动限制热量。',
    cdcLink: '数据来源：CDC Growth Charts',
    localNote: '示例数据仅保存在当前浏览器中。',
    kcalPerServing: '约 {kcal} kcal / 份 · {min} 分钟',
    ingredients: '食材',
    howToCook: '做法',
    recipeWarn: '请检查所有标签并避免过敏原交叉污染。',
    scanHint: '请在光线充足处对准标签',
    takePhoto: '拍照扫描',
    uploadPhoto: '上传图片',
    scanDefault: '支持泰语和英语 OCR，仅在浏览器本地处理',
    scanTextLabel: '识别到的文字',
    scanCheckBtn: '核对并编辑信息',
    manualBtn: '手动填写',
    scanSizeErr: '请选择不超过 12 MB 的图片',
    scanLoading: '正在加载识别器…',
    scanReading: '正在识别标签 {p}%',
    scanDone: '识别完成，保存前请核对信息',
    scanEmpty: '未识别到文字，请重试或手动填写',
    scanFail: '识别失败，请重试或手动填写',
    editIng: '编辑食材',
    addIng: '添加食材',
    foodName: '食材名称',
    brand: '品牌',
    kcal: '热量 (kcal)',
    serving: '每份含量',
    servingPh: '例如 100 克',
    expDate: '过期日期',
    saveItem: '保存食材',
    deleteItem: '删除食材',
    confirmDeleteQ: '确定要从冰箱删除 {name} 吗？',
    confirmDeleteBtn: '确认删除',
  },
} as const

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}
function GearIcon({ size = 22 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  )
}
function Art({ src, alt = '', className = '', fallback = 'bowl' }: { src: string; alt?: string; className?: string; fallback?: IconName }) {
  const [failed, setFailed] = useState('')
  return failed === src ? <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`grid place-items-center bg-[#e5edd4] text-leaf ${className}`}><Icon name={fallback} size={32} /></span> : <img src={src} alt={alt} className={className} onError={() => setFailed(src)} />
}
function useStored<T,>(key: string, init: () => T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : init() } catch { return init() }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Browsers may disable storage. */ } }, [key, value])
  return [value, setValue] as const
}
function Modal({ title, close, closeLabel = 'ปิด', children }: { title: string; close: () => void; closeLabel?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    if (dialog && !dialog.open) dialog.showModal()
    return () => { dialog?.close(); opener?.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-24px)] max-w-xl overflow-auto rounded-[22px] border border-[#d5bf67] bg-cream p-0 text-pine shadow-2xl backdrop:bg-[#103c2b]/65">
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e2cb76] bg-cream px-5 py-2.5"><h2 id="dialog-title" className="font-hand text-[36px] leading-none">{title}</h2><button aria-label={closeLabel} onClick={close} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-sun"><Icon name="x" /></button></div>
    {children}
  </dialog>
}
function Badge({ days }: { days: number }) {
  const s = status(days)
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold ${s.skin}`}>{s.text}</span>
}
function MealImage({ recipe, detail = false }: { recipe: Recipe; detail?: boolean }) {
  const size = detail ? 'h-[190px]' : 'h-[122px] lg:h-[150px]'
  return recipe.image ? <Art src={`${assets}/${recipe.image}`} alt={recipe.title} className={`${size} w-full object-cover object-center`} /> : <div className={`grid ${size} place-items-center bg-[#e9edcc] text-leaf`}><Icon name="bowl" size={44} /></div>
}
function PageTitle({ title, subtitle, icon }: { title: string; subtitle: string; icon: IconName }) {
  return <div className={`${panel} flex items-center justify-between gap-4 px-5 py-5 sm:px-6`}><div><h1 className="font-hand text-[40px] leading-none">{title}</h1><p className="mt-2 text-sm">{subtitle}</p></div><span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-cream text-leaf"><Icon name={icon} size={26} /></span></div>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 content-start gap-1.5 text-sm font-semibold">{label}{children}</label>
}

export default function App() {
  // ลำดับหน้า: p1 (เปิดแอป) -> p2 (กรอกข้อมูล) -> p31 (หน้าหลัก)
  const [flow, setFlow] = useState<'p1' | 'p2' | 'p31'>('p1')

  // การตั้งค่าภาษาและเพลงประกอบ (.mp3)
  const [lang, setLang] = useStored<Lang>('kindee-lang-v1', () => 'th')
  const [musicOn, setMusicOn] = useStored<boolean>('kindee-music-v1', () => false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ui = i18n[lang]

  const [tab, setTab] = useState<Tab>('Home')
  const [homeView, setHomeView] = useState<'home' | 'today'>('home')
  const [now, setNow] = useState(() => new Date())
  const today = dateKey(now)
  const [selected, setSelected] = useState<string | null>(null)
  const day = selected ?? today
  const planDay = day < today ? today : day
  const [weekOffset, setWeek] = useState(0)
  const [foods, setFoods] = useStored('kindee-inventory-v1', samples)
  const [profile, setProfile] = useStored('kindee-profile-v1', () => emptyProfile)
  const [draftProfile, setDraftProfile] = useState<Profile>(profile)
  const [goalEdit, setGoalEdit] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [expiryFilter, setExpiryFilter] = useState('all')
  const [foodForm, setFoodForm] = useState<Food | null>(null)
  const [remove, setRemove] = useState<Food | null>(null)
  const [openRecipe, setOpenRecipe] = useState<Recipe | null>(null)
  const [scanning, setScanning] = useState(false)
  const [scanSrc, setScanSrc] = useState('')
  const [scanText, setScanText] = useState('')
  const [scanNotice, setScanNotice] = useState('')
  const [ocrBusy, setOcrBusy] = useState(false)
  const scanRun = useRef(0)
  const [notice, setNotice] = useState('')
  const titleRef = useRef<HTMLElement>(null)
  const didMount = useRef(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!didMount.current) { didMount.current = true; return }
    titleRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [tab])
  useEffect(() => {
    if (!scanSrc) return
    return () => URL.revokeObjectURL(scanSrc)
  }, [scanSrc])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  // เล่นไฟล์เพลง /bgm.mp3 วนซ้ำอัตโนมัติเมื่อเปิดสวิตช์เพลง
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.35
    if (musicOn) {
      void audio.play().catch(() => { /* รอให้ผู้ใช้กดบนหน้าจอก่อนเล่น */ })
    } else {
      audio.pause()
    }
  }, [musicOn])

  const audioEl = <audio ref={audioRef} src="/bgm.mp3" loop preload="auto" />

  const settingsModal = settingsOpen && (
    <Modal title={ui.settings} close={() => setSettingsOpen(false)} closeLabel={ui.close}>
      <div className="space-y-5 p-5">
        <div>
          <p className="mb-2 text-sm font-bold">{ui.lang}</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['th', 'ไทย'],
              ['en', 'English'],
              ['zh', '中文'],
            ] as const).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={lang === code ? primary : secondary}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[15px] border border-[#e2cb76] bg-paper p-4">
          <div>
            <p className="font-bold">{ui.music}</p>
            <p className="text-sm text-[#645c3b]">{musicOn ? ui.on : ui.off}</p>
          </div>
          <button
            type="button"
            onClick={() => setMusicOn(v => !v)}
            className={musicOn ? primary : secondary}
          >
            {musicOn ? `🔊 ${ui.on}` : `🔇 ${ui.off}`}
          </button>
        </div>
      </div>
    </Modal>
  )

  const settingsBtn = (
    <button
      type="button"
      aria-label={ui.settings}
      onClick={e => { e.stopPropagation(); setSettingsOpen(true) }}
      className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-leaf text-cream shadow hover:bg-pine"
    >
      <GearIcon size={22} />
    </button>
  )

  // ------------------------------------------------------------------
  // หน้า P1: เปิดแอปมาเจอ (กดตรงไหนก็ได้เพื่อไปหน้า P2)
  // ------------------------------------------------------------------
  if (flow === 'p1') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => { setDraftProfile(profile); setFlow('p2') }}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { setDraftProfile(profile); setFlow('p2') } }}
        className="relative flex min-h-dvh w-full cursor-pointer select-none flex-col items-center justify-center bg-gradient-to-b from-sun from-[27.885%] to-cream p-6 text-center text-pine"
      >
        <div className="absolute right-4 top-4 sm:right-8 sm:top-5">
          {settingsBtn}
        </div>
        <div className="flex flex-col items-center gap-4">
          <span className="grid size-28 place-items-center overflow-hidden rounded-[28px] bg-cream shadow-lg ring-2 ring-[#dec665]">
            <Art src={`${assets}/3c344a70bb5539c1.png`} className="size-full scale-[1.46] object-contain" fallback="leaf" />
          </span>
          <div>
            <h1 className="font-hand text-[64px] leading-[.86] text-leaf sm:text-[76px]">
              KIN DEE<span className="text-[#9d421e]">.</span>
            </h1>
            <p className="mt-2 text-lg font-semibold text-pine">{ui.sub}</p>
          </div>
          <p className="mt-6 animate-pulse rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-cream shadow">
            {ui.tap}
          </p>
        </div>
        {settingsModal}
        {audioEl}
      </div>
    )
  }

  // ------------------------------------------------------------------
  // หน้า P2: กรอกข้อมูลโปรไฟล์ทั้งหมดแล้วกด Next เพื่อไปหน้า P31
  // ------------------------------------------------------------------
  if (flow === 'p2') {
    return (
      <div className="min-h-dvh w-full bg-gradient-to-b from-sun from-[27.885%] to-cream px-4 py-6 text-pine sm:px-8">
        <div className="mx-auto max-w-xl space-y-4">
          <div className={`${panel} flex items-center justify-between gap-3 px-5 py-4`}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-[15px] bg-cream ring-1 ring-[#dec665]">
                <Art src={`${assets}/3c344a70bb5539c1.png`} className="size-full scale-[1.46] object-contain" fallback="leaf" />
              </span>
              <div>
                <h1 className="font-hand text-[36px] leading-none">My Profile</h1>
                <p className="mt-1 text-sm">{ui.profileSub}</p>
              </div>
            </div>
            {settingsBtn}
          </div>

          <form
            className={`${box} space-y-4 p-5`}
            onSubmit={e => {
              e.preventDefault()
              setProfile(draftProfile)
              setFlow('p31')
              setNotice(ui.saved)
            }}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={ui.nameLabel}><input className={field} required maxLength={50} placeholder={ui.namePh} value={draftProfile.name} onChange={e => setDraftProfile({ ...draftProfile, name: e.target.value })} /></Field>
              <Field label={ui.birthLabel}><input className={field} type="date" min="1900-01-01" max={today} value={draftProfile.birth} onChange={e => setDraftProfile({ ...draftProfile, birth: e.target.value })} /></Field>
              <Field label={ui.sexLabel}><select className={field} value={draftProfile.sex} onChange={e => setDraftProfile({ ...draftProfile, sex: e.target.value })}><option value="">{ui.sexChoose}</option><option value="female">{ui.female}</option><option value="male">{ui.male}</option><option value="unspecified">{ui.unspecified}</option></select></Field>
              <Field label={ui.activityLabel}><select className={field} value={draftProfile.activity} onChange={e => setDraftProfile({ ...draftProfile, activity: e.target.value })}><option value="">{ui.activityChoose}</option>{['น้อย', 'ปานกลาง', 'ค่อนข้างมาก', 'มาก'].map(s => <option key={s}>{s}</option>)}</select></Field>
              <Field label={ui.weightLabel}><input className={field} type="number" min="1" max="500" step="0.1" value={draftProfile.weight} onChange={e => setDraftProfile({ ...draftProfile, weight: e.target.value })} /></Field>
              <Field label={ui.heightLabel}><input className={field} type="number" min="30" max="300" step="0.1" value={draftProfile.height} onChange={e => setDraftProfile({ ...draftProfile, height: e.target.value })} /></Field>
            </div>
            {([['likes', ui.likesLabel], ['dislikes', ui.dislikesLabel], ['goal', ui.goalLabel]] as const).map(([key, label]) => (
              <Field key={key} label={label}><input className={field} maxLength={160} value={draftProfile[key]} onChange={e => setDraftProfile({ ...draftProfile, [key]: e.target.value })} /></Field>
            ))}
            <fieldset>
              <legend className="mb-1 text-sm font-bold">{ui.allergyLabel}</legend>
              <div className="flex flex-wrap gap-2">
                {allergens.map(([key, label]) => (
                  <label key={key} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#d8c76f] bg-cream px-3 text-sm">
                    <input type="checkbox" className="size-4 accent-leaf" checked={draftProfile.allergies.includes(key)} onChange={e => setDraftProfile({ ...draftProfile, allergies: e.target.checked ? [...draftProfile.allergies, key] : draftProfile.allergies.filter(k => k !== key) })} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label={ui.otherAllergyLabel}><input className={field} maxLength={200} value={draftProfile.otherAllergies} onChange={e => setDraftProfile({ ...draftProfile, otherAllergies: e.target.value })} /></Field>

            <button type="submit" className={`${primary} w-full text-base`}>
              {ui.next} <Icon name="arrow" size={20} />
            </button>
          </form>
        </div>
        {settingsModal}
        {audioEl}
      </div>
    )
  }

  // ------------------------------------------------------------------
  // หน้า P31: หน้าหลักของแอป KIN DEE
  // ------------------------------------------------------------------
  const sorted = [...foods].sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999'))
  const soon = sorted.filter(f => daysLeft(f.expiry, today) >= 0 && daysLeft(f.expiry, today) <= 5)
  const recommendations = recommend(foods, profile, planDay)
  const start = shift(now, -((now.getDay() + 6) % 7) + weekOffset * 7)
  const week = Array.from({ length: 7 }, (_, i) => shift(start, i))
  const report = growth(profile, today)
  const closeScan = () => { scanRun.current++; setOcrBusy(false); setScanning(false); setScanSrc(''); setScanText(''); setScanNotice('') }
  async function scan(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) { setScanNotice(ui.scanSizeErr); return }
    const run = ++scanRun.current
    setScanSrc(URL.createObjectURL(file)); setScanText(''); setScanNotice(ui.scanLoading); setOcrBusy(true)
    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker(['tha', 'eng'], 1, { logger: result => { if (scanRun.current === run && result.status === 'recognizing text') setScanNotice(ui.scanReading.replace('{p}', String(Math.round(result.progress * 100)))) } })
      try {
        if (scanRun.current !== run) return
        const { data } = await worker.recognize(file)
        if (scanRun.current !== run) return
        setScanText(data.text)
        setScanNotice(data.text.trim() ? ui.scanDone : ui.scanEmpty)
      } finally { await worker.terminate() }
    } catch {
      if (scanRun.current === run) setScanNotice(ui.scanFail)
    } finally { if (scanRun.current === run) setOcrBusy(false) }
  }

  const dayLabel = parseDay(day).toLocaleDateString(ui.locale, { weekday: 'long', day: 'numeric', month: 'long' })
  return <div className="min-h-dvh w-full bg-gradient-to-b from-sun from-[27.885%] to-cream pb-[106px]">
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <header className="flex items-center justify-between gap-3 py-3.5 sm:py-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-[15px] bg-cream ring-1 ring-[#dec665] sm:size-14"><Art src={`${assets}/3c344a70bb5539c1.png`} className="size-full scale-[1.46] object-contain" fallback="leaf" /></span>
          <div><div className="font-hand text-[34px] leading-[.86] text-leaf sm:text-[40px]">KIN DEE<span className="text-[#9d421e]">.</span></div><p className="mt-1.5 text-sm font-semibold">{ui.sub}</p></div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-2 rounded-[20px] bg-leaf px-3.5 py-1.5 text-cream sm:px-4"><Icon name="Expiry" size={18} /><div className="text-right"><time dateTime={now.toISOString()} className="block font-hand text-[30px] leading-none tabular-nums">{now.toLocaleTimeString(ui.locale, { hour: '2-digit', minute: '2-digit' })}</time><div className="text-xs font-semibold">{dateLabel(today)}</div></div></div>
          {settingsBtn}
        </div>
      </header>
      <main ref={titleRef} tabIndex={-1} className="space-y-3 outline-none sm:space-y-4">
        {tab === 'Home' && <>
          <div aria-label="Home view" className="grid grid-cols-2 gap-2 rounded-[20px] bg-sage p-1.5 sm:max-w-md">
            {(['home', 'today'] as const).map(view => <button key={view} aria-pressed={view === homeView} onClick={() => setHomeView(view)} className={`min-h-11 rounded-[16px] font-hand text-[32px] leading-none ${view === homeView ? 'bg-leaf text-cream' : 'bg-cream text-pine hover:bg-sun'}`}>{view}</button>)}
          </div>
          {homeView === 'home' && <section className={`${panel} relative isolate overflow-hidden px-5 py-4 sm:px-7 sm:py-6`}>
            <div aria-hidden="true" className="pointer-events-none absolute -right-9 -top-24 -z-10 size-64 rounded-full border-[26px] border-[#2e8053] sm:right-9 sm:-top-30 sm:size-76" />
            <div className="flex items-center gap-2 text-sm font-semibold text-sun"><Icon name="leaf" size={17} /> {ui.planTip}</div>
            <h1 className="mt-1.5 font-hand text-[36px] leading-none sm:text-[48px]">{now.getHours() < 12 ? ui.morning : now.getHours() < 18 ? ui.afternoon : ui.evening}</h1>
            <p className="mt-1 max-w-[18ch] font-hand text-[32px] leading-[.99] sm:max-w-none sm:text-[36px]">{ui.eatQ}</p>
          </section>}
          <div className={homeView === 'home' ? 'grid gap-3 md:grid-cols-[1.25fr_1fr] sm:gap-4' : ''}>
            <section className={`${panel} p-3.5 sm:p-4`}>
              <div className="flex items-center justify-between gap-1 px-1 pb-2">
                <h2 className="flex items-center gap-2 font-hand text-[36px] leading-none">Calendar <Art src={`${assets}/0d1834833155a746.svg`} fallback="Expiry" /></h2>
                <div className="flex items-center gap-0.5">
                  <button className="grid size-11 place-items-center rounded-full hover:bg-pine" aria-label={ui.prevWeek} onClick={() => setWeek(v => v - 1)}><Icon name="left" size={18} /></button>
                  <button className="grid size-11 place-items-center rounded-full hover:bg-pine" aria-label={ui.nextWeek} onClick={() => setWeek(v => v + 1)}><Icon name="right" size={18} /></button>
                </div>
              </div>
              <div className="rounded-[15px] bg-cream px-2 py-2.5 text-pine sm:px-3">
                <div className="flex items-center justify-between gap-1 px-1"><p className="text-sm font-bold">{dayLabel}</p><button className="min-h-11 px-1 text-sm font-bold underline underline-offset-4" onClick={() => { setSelected(null); setWeek(0) }}>{ui.todayBtn}</button></div>
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1">{week.map(d => {
                  const key = dateKey(d)
                  return <button key={key} onClick={() => setSelected(key === today ? null : key)} aria-label={dateLabel(key)} aria-current={key === today ? 'date' : undefined} aria-pressed={key === day} className={`relative flex min-h-[61px] min-w-0 flex-col items-center justify-center rounded-[12px] text-sm ${key === day ? 'bg-leaf text-cream' : 'hover:bg-sun'}`}><span>{d.toLocaleDateString(ui.locale, { weekday: 'short' })}</span><span className="font-hand text-[26px] leading-none">{d.getDate()}</span>{sorted.some(item => item.expiry === key) && <i className="absolute bottom-1 size-1 rounded-full bg-current" />}</button>
                })}</div>
              </div>
            </section>
            {homeView === 'home' && <section className={`${panel} px-4 py-3.5 sm:px-5`}>
              <div className="mb-1 flex items-center justify-between gap-2"><h2 className="font-hand text-[36px] leading-none">Reminder</h2><button className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-sm font-semibold hover:bg-pine" onClick={() => { setExpiryFilter('all'); setTab('Expiry') }}>{ui.viewAll} <Icon name="arrow" size={17} /></button></div>
              {soon.length ? <ul className="divide-y divide-[#69a382]">{soon.slice(0, 3).map(item => <li key={item.id}><button onClick={() => setFoodForm(item)} className="flex min-h-11 w-full items-center justify-between gap-2 py-1.5 text-left text-sm hover:text-white"><span className="flex min-w-0 items-center gap-2 break-words"><Art src={`${assets}/0e67d7e710d9b481.svg`} className="shrink-0" />{item.name}</span><Badge days={daysLeft(item.expiry, today)} /></button></li>)}</ul> : <p className="py-4 text-sm">{ui.noSoon}</p>}
            </section>}
          </div>
          <section aria-labelledby="meal-title">
            <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2 px-1 pt-1">
              <div><h2 id="meal-title" className="font-hand text-[36px] leading-none">{ui.todayMenu}</h2><p className="mt-1 text-sm">{ui.menuSub} · {dateLabel(planDay)}</p></div>
              <button onClick={() => setTab('My Goal')} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-3 text-sm font-semibold ring-1 ring-[#e2cb76] hover:bg-paper"><Icon name="leaf" size={17} /> {ui.setAllergy}</button>
            </div>
            {day < today && <p className="mb-2 text-sm">{ui.pastDayNote}</p>}
            <div className="grid gap-3 md:grid-cols-3 sm:gap-4">
              {recommendations.map(({ meal, pick }) => <article key={meal} className={`${panel} overflow-hidden`}>
                <div className="flex min-h-12 items-center justify-between gap-2 px-4 py-1.5"><h3 className="font-hand text-[36px] leading-none">{meal}</h3>{pick && <span className="shrink-0 text-xs font-semibold">≈ {pick.recipe.kcal} kcal</span>}</div>
                {pick ? <button onClick={() => setOpenRecipe(pick.recipe)} className="group block w-full text-left focus-visible:outline-offset-[-4px]">
                  <MealImage recipe={pick.recipe} />
                  <div className="flex items-center justify-between gap-2 px-4 py-3"><div className="min-w-0"><p className="font-semibold">{pick.recipe.title}</p><p className="mt-1 text-sm text-cream">{ui.useFirst.replace('{name}', pick.earliest.name)} · {status(pick.days).text}</p></div><span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-leaf group-hover:bg-sun"><Icon name="arrow" size={18} /></span></div>
                </button> : <div className="px-4 py-5 text-sm">{ui.noRecipe}</div>}
              </article>)}
            </div>
            <p className="mt-2.5 px-1 text-sm">{ui.menuWarn}</p>
          </section>
        </>}

        {tab === 'Fridge' && <>
          <PageTitle title="Ingredient" subtitle={ui.fridgeSub.replace('{n}', String(foods.length))} icon="Fridge" />
          <div className="flex flex-wrap gap-2">
            <label className="flex min-h-12 min-w-[min(100%,230px)] flex-1 items-center gap-2 rounded-[15px] border border-[#dccb7d] bg-paper px-3"><Icon name="search" size={19} /><input type="search" aria-label={ui.searchLabel} placeholder={ui.searchPh} value={query} onChange={e => setQuery(e.target.value)} className="min-h-11 w-full min-w-0 text-sm outline-offset-[-2px]" /></label>
            <button className={primary} onClick={() => setScanning(true)}><Icon name="camera" /> {ui.scanFood}</button>
            <button className={secondary} onClick={() => setFoodForm({ ...emptyFood })}><Icon name="plus" size={19} /> {ui.addItem}</button>
          </div>
          <Field label={ui.category}><select className={field} value={category} onChange={e => setCategory(e.target.value)}><option value="All">{ui.allCategories}</option>{categories.map(c => <option key={c}>{c}</option>)}</select></Field>
          <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
            {categories.filter(c => category === 'All' || c === category).map(c => {
              const items = sorted.filter(food => food.category === c && `${food.name} ${food.brand}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
              return <section key={c} className={`${panel} overflow-hidden`}>
                <h2 className="flex items-center gap-1.5 px-3 py-1.5 font-hand text-[32px] leading-none"><Art src={`${assets}/6d18e05b33747471.svg`} className="shrink-0" /> {c} <span className="ml-auto pr-1 font-sans text-sm">{items.length}</span></h2>
                <div className="mx-2 mb-2 rounded-[15px] bg-paper p-1 text-pine">{items.length ? items.map(item => <button key={item.id} onClick={() => setFoodForm(item)} className="flex min-h-16 w-full items-center justify-between gap-2 rounded-[12px] p-2.5 text-left hover:bg-cream"><span className="min-w-0 break-words text-sm"><span className="block font-bold">{item.name}{item.brand ? ` · ${item.brand}` : ''}</span><span className="block">{ui.expLabel}: {dateLabel(item.expiry)}</span><span className="block">{item.kcal ? `${item.kcal} kcal` : ui.noKcal}{item.serving && ` / ${item.serving}`}</span></span><Icon name="edit" size={18} /></button>) : <p className="p-3 text-sm">{ui.noCatItems}</p>}</div>
              </section>
            })}
          </div>
        </>}
        {tab === 'Expiry' && <>
          <PageTitle title="Expiry" subtitle={ui.expirySub} icon="Expiry" />
          <div className="flex flex-wrap gap-2" aria-label="filter">{(['all', 'soon', 'check', 'good', 'expired', 'unknown'] as const).map(key => <button key={key} aria-pressed={expiryFilter === key} className={expiryFilter === key ? primary : secondary} onClick={() => setExpiryFilter(key)}>{ui.filters[key]}{key !== 'all' && <span>{sorted.filter(item => status(daysLeft(item.expiry, today)).group === key).length}</span>}</button>)}</div>
          {[
            { title: ui.expGroupUpcoming, match: (d: number) => Number.isFinite(d) && d >= 0 },
            { title: ui.expGroupExpired, match: (d: number) => d < 0 },
            { title: ui.expGroupUnknown, match: (d: number) => !Number.isFinite(d) },
          ].map(group => {
            const entries = sorted.filter(item => { const d = daysLeft(item.expiry, today); return group.match(d) && (expiryFilter === 'all' || status(d).group === expiryFilter) })
            if (!entries.length) return null
            return <section key={group.title} className={`${box} overflow-hidden`}><h2 className="bg-leaf px-4 py-3 text-base font-bold text-cream">{group.title}</h2><ul className="divide-y divide-[#e6dfb4] px-3">{entries.map(item => <li key={item.id}><button onClick={() => setFoodForm(item)} className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-cream"><span className="min-w-0 break-words"><span className="block font-bold">{item.name}</span><span className="block text-sm">{dateLabel(item.expiry)}</span></span><Badge days={daysLeft(item.expiry, today)} /></button></li>)}</ul></section>
          })}
          {!sorted.some(item => expiryFilter === 'all' || status(daysLeft(item.expiry, today)).group === expiryFilter) && <p className={`${box} p-5`}>{ui.noFilterItems}</p>}
        </>}
        {tab === 'My Goal' && <>
          <PageTitle title="My Goal" subtitle={ui.goalSub} icon="My Goal" />
          <div className="grid items-start gap-3 lg:grid-cols-[1fr_.68fr]">
            {!goalEdit ? <section className={`${panel} overflow-hidden`}>
              <div className="flex items-center gap-4 bg-[#397855] px-4 py-2"><Art src={`${assets}/c358acdcdbaa0898.svg`} className="shrink-0" fallback="My Goal" /><div className="min-w-0"><h2 className="break-words font-hand text-[36px] leading-none">{profile.name || 'My Profile'}</h2><p className="mt-1 text-sm">{report ? ui.ageText.replace('{n}', String(report.age)) : ui.noAge}</p></div></div>
              <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-sm">{[
                [ui.sexLabel, profile.sex === 'male' ? ui.male : profile.sex === 'female' ? ui.female : profile.sex ? ui.unspecified : ''],
                [ui.activityLabel, profile.activity],
                [ui.heightLabel, profile.height],
                [ui.weightLabel, profile.weight],
                [ui.likesLabel, profile.likes],
                [ui.dislikesLabel, profile.dislikes],
                [ui.allergyLabel, [...allergens.filter(([key]) => profile.allergies.includes(key)).map(([, label]) => label), profile.otherAllergies].filter(Boolean).join(', ')],
                [ui.goalLabel, profile.goal],
              ].map(([label, value]) => <div key={label} className="min-w-0 break-words"><dt className="font-bold text-sun">{label}</dt><dd>{value || ui.notSpecified}</dd></div>)}</dl>
              <button className={`${secondary} mx-5 mb-5`} onClick={() => { setDraftProfile(profile); setGoalEdit(true) }}><Icon name="edit" size={18} /> {ui.editProfile}</button>
            </section> : <form className={`${box} space-y-4 p-4 sm:p-5`} onSubmit={e => { e.preventDefault(); setProfile(draftProfile); setGoalEdit(false); setNotice(ui.saved) }}>
              <h2 className="font-hand text-[36px] leading-none">My Profile</h2>
              <div className="grid grid-cols-2 gap-3">
                <Field label={ui.nameLabel}><input className={field} maxLength={50} value={draftProfile.name} onChange={e => setDraftProfile({ ...draftProfile, name: e.target.value })} /></Field>
                <Field label={ui.birthLabel}><input className={field} type="date" min="1900-01-01" max={today} value={draftProfile.birth} onChange={e => setDraftProfile({ ...draftProfile, birth: e.target.value })} /></Field>
                <Field label={ui.sexLabel}><select className={field} value={draftProfile.sex} onChange={e => setDraftProfile({ ...draftProfile, sex: e.target.value })}><option value="">{ui.sexChoose}</option><option value="female">{ui.female}</option><option value="male">{ui.male}</option><option value="unspecified">{ui.unspecified}</option></select></Field>
                <Field label={ui.activityLabel}><select className={field} value={draftProfile.activity} onChange={e => setDraftProfile({ ...draftProfile, activity: e.target.value })}><option value="">{ui.activityChoose}</option>{['น้อย', 'ปานกลาง', 'ค่อนข้างมาก', 'มาก'].map(s => <option key={s}>{s}</option>)}</select></Field>
                <Field label={ui.weightLabel}><input className={field} type="number" min="1" max="500" step="0.1" value={draftProfile.weight} onChange={e => setDraftProfile({ ...draftProfile, weight: e.target.value })} /></Field>
                <Field label={ui.heightLabel}><input className={field} type="number" min="30" max="300" step="0.1" value={draftProfile.height} onChange={e => setDraftProfile({ ...draftProfile, height: e.target.value })} /></Field>
              </div>
              {([['likes', ui.likesLabel], ['dislikes', ui.dislikesLabel], ['goal', ui.goalLabel]] as const).map(([key, label]) => <Field key={key} label={label}><input className={field} maxLength={160} value={draftProfile[key]} onChange={e => setDraftProfile({ ...draftProfile, [key]: e.target.value })} /></Field>)}
              <fieldset><legend className="mb-1 text-sm font-bold">{ui.allergyLabel}</legend><div className="flex flex-wrap gap-2">{allergens.map(([key, label]) => <label key={key} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#d8c76f] bg-cream px-3 text-sm"><input type="checkbox" className="size-4 accent-leaf" checked={draftProfile.allergies.includes(key)} onChange={e => setDraftProfile({ ...draftProfile, allergies: e.target.checked ? [...draftProfile.allergies, key] : draftProfile.allergies.filter(k => k !== key) })} />{label}</label>)}</div></fieldset>
              <Field label={ui.otherAllergyLabel}><input className={field} maxLength={200} value={draftProfile.otherAllergies} onChange={e => setDraftProfile({ ...draftProfile, otherAllergies: e.target.value })} /></Field>
              <p className="text-sm">{ui.allergyNote}</p>
              <div className="flex flex-wrap gap-2"><button className={primary}>{ui.saveProfile}</button><button type="button" className={secondary} onClick={() => setGoalEdit(false)}>{ui.cancel}</button></div>
            </form>}
            <section className={`${box} p-5`}>
              <h2 className="font-hand text-[36px] leading-none">{ui.eatAll5}</h2>
              <p className="mt-2 text-sm">{ui.eatAll5Desc}</p>
              <ul className="mt-3 flex flex-wrap gap-2">{foodGroups.map((group, i) => <li key={group} className="rounded-full bg-cream px-3 py-1.5 text-sm font-semibold">{i + 1}. {group}</li>)}</ul>
              <div className="mt-4 rounded-[15px] bg-[#e3efda] p-3.5 text-sm"><h3 className="font-bold">{ui.teenTitle}</h3>
                {report?.teen && report.band ? <p className="mt-1">{ui.teenBand.replace('{band}', report.band)}</p> : <p className="mt-1">{report?.teen ? ui.teenNeed : ui.teenRange}</p>}
                <p className="mt-2">{ui.noBmi}</p>
                <a href="https://www.cdc.gov/growthcharts/cdc-data-files.htm" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-bold underline">{ui.cdcLink}</a>
              </div>
              <p className="mt-3 text-sm">{ui.localNote}</p>
            </section>
          </div>
        </>}
      </main>
    </div>
    <nav aria-label="Main menu" className="fixed inset-x-0 bottom-0 z-20 border-t border-[#d9bf67] bg-sun pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_24px_#78551017]">
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 px-2 py-1.5">
        {tabs.map(item => <button key={item} aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)} className="group flex min-h-[65px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[16px] px-0.5 font-hand text-[21px] leading-none text-pine hover:bg-cream/65">
          <span className={`grid h-10 w-12 place-items-center rounded-full ${tab === item ? 'bg-cream shadow-[2px_3px_5px_#795c2c45]' : 'bg-[radial-gradient(ellipse_at_center,#d3e6b4_5%,#f9edab_72%)]'}`}><Icon name={item} size={23} /></span><span className={tab === item ? 'underline decoration-2 underline-offset-3' : ''}>{ui.nav[item]}</span>
        </button>)}
      </div>
    </nav>
    {settingsModal}
    {openRecipe && <Modal title={openRecipe.meal} close={() => setOpenRecipe(null)} closeLabel={ui.close}>
      <div className="bg-leaf text-cream">
        <MealImage recipe={openRecipe} detail />
        <div className="space-y-4 p-5 text-sm">
          <div><h3 className="text-xl font-bold">{openRecipe.title}</h3><p className="mt-1">{ui.kcalPerServing.replace('{kcal}', String(openRecipe.kcal)).replace('{min}', String(openRecipe.min))}</p></div>
          <section><h3 className="font-hand text-[36px] leading-none">{ui.ingredients}</h3><ul className="mt-1 list-disc space-y-1 pl-5">{openRecipe.ingredients.map(i => <li key={i}>{i}</li>)}</ul></section>
          <section><h3 className="font-hand text-[36px] leading-none">{ui.howToCook}</h3><ol className="mt-1 list-decimal space-y-2 pl-5">{openRecipe.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
          <p className="rounded-xl bg-cream p-3 text-pine">{ui.recipeWarn}</p>
        </div>
      </div>
    </Modal>}
    {scanning && <Modal title={ui.scanFood} close={closeScan} closeLabel={ui.close}>
      <div className="space-y-3 p-4">
        <div className="relative grid min-h-44 place-items-center overflow-hidden rounded-[20px] border-2 border-dashed border-sage bg-[#e3edce] text-center">
          {scanSrc ? <Art src={scanSrc} alt="Selected label" className="h-56 w-full object-contain" fallback="camera" /> : <div className="grid justify-items-center gap-2 px-4 py-8 text-sm"><Icon name="camera" size={35} /> {ui.scanHint}</div>}
        </div>
        <div className="flex flex-wrap gap-2">
          {([[ui.takePhoto, true], [ui.uploadPhoto, false]] as const).map(([label, camera]) => <label key={label} className={`${camera ? primary : secondary} relative cursor-pointer focus-within:outline-2 focus-within:outline-offset-2`}><Icon name={camera ? 'camera' : 'plus'} size={18} />{label}<input className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label={label} type="file" accept="image/*" capture={camera ? 'environment' : undefined} onChange={e => { void scan(e.target.files?.[0]); e.target.value = '' }} /></label>)}
        </div>
        <p className="text-sm" role="status">{scanNotice || ui.scanDefault}</p>
        {scanSrc && !ocrBusy && <Field label={ui.scanTextLabel}><textarea rows={3} value={scanText} onChange={e => setScanText(e.target.value)} className={field} /></Field>}
        <button className={`${primary} disabled:cursor-not-allowed disabled:bg-sage disabled:text-[#102d20]`} disabled={ocrBusy} onClick={() => { setFoodForm({ ...emptyFood, ...parseLabel(scanText) }); closeScan() }}>{scanText.trim() ? ui.scanCheckBtn : ui.manualBtn}</button>
      </div>
    </Modal>}
    {foodForm && !remove && <Modal title={foodForm.id ? ui.editIng : ui.addIng} close={() => setFoodForm(null)} closeLabel={ui.close}>
      <form className="space-y-3 p-4" onSubmit={e => {
        e.preventDefault()
        if (!foodForm.name.trim()) return
        const data = { ...foodForm, name: foodForm.name.trim(), id: foodForm.id || crypto.randomUUID() }
        setFoods(items => foodForm.id ? items.map(item => item.id === data.id ? data : item) : [...items, data])
        if (!foodForm.id) { setQuery(''); setCategory('All') }
        setFoodForm(null); setNotice(ui.savedItem)
      }}>
        <Field label={ui.foodName}><input className={field} required maxLength={100} value={foodForm.name} onChange={e => setFoodForm({ ...foodForm, name: e.target.value })} /></Field>
        <Field label={ui.brand}><input className={field} maxLength={100} value={foodForm.brand} onChange={e => setFoodForm({ ...foodForm, brand: e.target.value })} /></Field>
        <Field label={ui.category}><select className={field} value={foodForm.category} onChange={e => setFoodForm({ ...foodForm, category: e.target.value as Food['category'] })}>{categories.map(c => <option key={c}>{c}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-3"><Field label={ui.kcal}><input type="number" min="0" step="any" className={field} value={foodForm.kcal} onChange={e => setFoodForm({ ...foodForm, kcal: e.target.value })} /></Field><Field label={ui.serving}><input className={field} maxLength={75} placeholder={ui.servingPh} value={foodForm.serving} onChange={e => setFoodForm({ ...foodForm, serving: e.target.value })} /></Field></div>
        <Field label={ui.expDate}><input className={field} type="date" min="1900-01-01" max="2199-12-31" value={foodForm.expiry} onChange={e => setFoodForm({ ...foodForm, expiry: e.target.value })} /></Field>
        <div className="flex flex-wrap gap-2 pt-1"><button className={primary}>{ui.saveItem}</button>{foodForm.id && <button type="button" className="min-h-11 rounded-[15px] bg-[#ffd2c5] px-4 font-semibold text-[#7e251c]" onClick={() => setRemove(foodForm)}>{ui.deleteItem}</button>}</div>
      </form>
    </Modal>}
    {remove && <Modal title={ui.deleteItem} close={() => setRemove(null)} closeLabel={ui.close}><div className="space-y-3 p-4"><p>{ui.confirmDeleteQ.replace('{name}', remove.name)}</p><div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-[15px] bg-[#902f24] px-4 font-semibold text-white" onClick={() => { setFoods(items => items.filter(item => item.id !== remove.id)); setRemove(null); setFoodForm(null); setNotice(ui.deletedItem) }}>{ui.confirmDeleteBtn}</button><button className={secondary} onClick={() => setRemove(null)}>{ui.cancel}</button></div></div></Modal>}
    {notice && <div role="status" className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-pine px-4 py-2 text-center text-sm font-semibold text-white shadow-lg">{notice}</div>}
    {audioEl}
  </div>
}