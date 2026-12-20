import type { Appetite, ArchetypeId, Coworker, Tag } from '../types/game';

export interface CoworkerArchetypeTemplate {
  archetype: ArchetypeId;
  archetypeLabel: string;
  defaultNames: string[];
  avatarVariant: number;
  appetite: Appetite;
  likes: Tag[];
  dislikes: Tag[];
  restrictions: Tag[];
  expectation: string;
  publicClue: string;
  hiddenClue: string;
}

/**
 * 12 fictional coworker archetypes with natural, everyday Taiwanese office banter.
 * Public clues are intentionally subtle so calling/thinking actually matters.
 */
export const COWORKER_ARCHETYPES: Record<ArchetypeId, CoworkerArchetypeTemplate> = {
  meat_lover: {
    archetype: 'meat_lover',
    archetypeLabel: '肉食派',
    defaultNames: ['阿凱', '家豪', '柏翰'],
    avatarVariant: 0,
    appetite: 'medium',
    likes: ['meat', 'main'],
    dislikes: [],
    restrictions: [],
    expectation: '希望每人至少有一份肉類主食',
    publicClue: '「今天想吃重口味一點」',
    hiddenClue: '無肉不歡，沒有肉類主食會覺得沒吃到正餐',
  },
  small_appetite: {
    archetype: 'small_appetite',
    archetypeLabel: '小鳥胃',
    defaultNames: ['小芸', '品妤', '芷晴'],
    avatarVariant: 1,
    appetite: 'small',
    likes: ['snack', 'vegetable'],
    dislikes: [],
    restrictions: [],
    expectation: '份量剛好就好，偏好小份多樣',
    publicClue: '「中午便當吃蠻飽的」',
    hiddenClue: '食量小，塞太多會吃不完，比較喜歡小點跟菜',
  },
  big_eater: {
    archetype: 'big_eater',
    archetypeLabel: '大食量',
    defaultNames: ['大明', '承恩', '俊傑'],
    avatarVariant: 2,
    appetite: 'large',
    likes: ['meat', 'classic', 'main'],
    dislikes: [],
    restrictions: [],
    expectation: '吃飽最重要，份量要夠',
    publicClue: '「忙到剛剛都還沒吃午餐」',
    hiddenClue: '食量大，一般份量會吃不飽',
  },
  vegetarian: {
    archetype: 'vegetarian',
    archetypeLabel: '素食者',
    defaultNames: ['佩珊', '宜庭', '欣怡'],
    avatarVariant: 3,
    appetite: 'medium',
    likes: ['vegetable', 'soy'],
    dislikes: [],
    restrictions: ['meat', 'seafood'],
    expectation: '不吃肉與海鮮，需要豆類或菇類當主食',
    publicClue: '「平常都自己帶便當」',
    hiddenClue: '吃素（不吃肉與海鮮），需要百頁、豆干或杏鮑菇才吃得飽',
  },
  no_spicy: {
    archetype: 'no_spicy',
    archetypeLabel: '不吃辣',
    defaultNames: ['志豪', '宗翰', '明哲'],
    avatarVariant: 4,
    appetite: 'medium',
    likes: ['classic', 'meat'],
    dislikes: [],
    restrictions: ['spicy'],
    expectation: '完全不吃辣',
    publicClue: '「等下還要報告，吃原味就好」',
    hiddenClue: '完全不吃辣，辣味品項一律沒辦法碰',
  },
  seafood_allergy: {
    archetype: 'seafood_allergy',
    archetypeLabel: '海鮮過敏',
    defaultNames: ['雅婷', '郁雯', '詩涵'],
    avatarVariant: 5,
    appetite: 'medium',
    likes: ['meat', 'vegetable'],
    dislikes: [],
    restrictions: ['seafood'],
    expectation: '對海鮮過敏，務必避開海鮮類',
    publicClue: '「我都吃固定那幾樣」',
    hiddenClue: '對海鮮過敏，魷魚等海鮮類絕對不能吃到',
  },
  sweet_tooth: {
    archetype: 'sweet_tooth',
    archetypeLabel: '甜食控',
    defaultNames: ['佳穎', '鈺婷', '子晴'],
    avatarVariant: 6,
    appetite: 'small',
    likes: ['sweet', 'drink'],
    dislikes: [],
    restrictions: [],
    expectation: '有地瓜、芋籤、仙草凍或飲料會很開心',
    publicClue: '「下午好想吃點解饞的」',
    hiddenClue: '小食量甜食控，有甜的或飲料就會加分',
  },
  budget_guardian: {
    archetype: 'budget_guardian',
    archetypeLabel: '預算守門員',
    defaultNames: ['建宏', '國華', '文傑'],
    avatarVariant: 7,
    appetite: 'medium',
    likes: ['classic', 'main'],
    dislikes: [],
    restrictions: [],
    expectation: '預算花得剛剛好、不浪費',
    publicClue: '「這攤走部門公費報帳喔」',
    hiddenClue: '在意預算有沒有花完、會不會浪費剩一堆',
  },
  anti_scramble: {
    archetype: 'anti_scramble',
    archetypeLabel: '怕搶食的人',
    defaultNames: ['思妤', '家瑜', '若菱'],
    avatarVariant: 8,
    appetite: 'medium',
    likes: ['classic', 'snack'],
    dislikes: [],
    restrictions: [],
    expectation: '不喜歡搶最後一塊，熱門品項要夠分',
    publicClue: '「你們先夾，我晚點再過去」',
    hiddenClue: '怕搶食，熱門東西如果只點一兩份會吃不到',
  },
  explorer: {
    archetype: 'explorer',
    archetypeLabel: '嘗鮮派',
    defaultNames: ['宇軒', '彥廷', '哲維'],
    avatarVariant: 9,
    appetite: 'medium',
    likes: ['snack', 'vegetable', 'sweet'],
    dislikes: [],
    restrictions: [],
    expectation: '喜歡品項多樣，不要全點一樣的',
    publicClue: '「每次都點一樣有點無聊」',
    hiddenClue: '喜歡種類多，至少 4–5 種不同品項才過癮',
  },
  classic_fan: {
    archetype: 'classic_fan',
    archetypeLabel: '經典派',
    defaultNames: ['冠廷', '威廷', '育誠'],
    avatarVariant: 10,
    appetite: 'medium',
    likes: ['classic', 'main'],
    dislikes: [],
    restrictions: [],
    expectation: '鹹酥雞、甜不辣、薯條這些基本款要有',
    publicClue: '「老樣子就好，隨便」',
    hiddenClue: '基本款派，鹹酥雞、雞排、甜不辣或薯條最對胃口',
  },
  latecomer: {
    archetype: 'latecomer',
    archetypeLabel: '遲到的人',
    defaultNames: ['怡君', '惠雯', '孟庭'],
    avatarVariant: 11,
    appetite: 'medium',
    likes: ['main', 'classic'],
    dislikes: [],
    restrictions: [],
    expectation: '開會會晚到，需要能留著的一人份',
    publicClue: '「四點才會回座位」',
    hiddenClue: '會晚到，大份共享的通常早被夾光，需要獨立一人份',
  },
};

export const ARCHETYPE_LIST: ArchetypeId[] = Object.keys(
  COWORKER_ARCHETYPES
) as ArchetypeId[];

export function createCoworker(
  id: string,
  archetype: ArchetypeId,
  options?: {
    name?: string;
    nameIndex?: number;
    revealed?: boolean;
    groupSize?: number;
    groupName?: string;
    publicClueOverride?: string;
  }
): Coworker {
  const tpl = COWORKER_ARCHETYPES[archetype];
  const nameIdx = options?.nameIndex ?? 0;
  const name =
    options?.name ?? tpl.defaultNames[nameIdx % tpl.defaultNames.length];
  return {
    id,
    name,
    archetype: tpl.archetype,
    archetypeLabel: tpl.archetypeLabel,
    avatarVariant: tpl.avatarVariant,
    appetite: tpl.appetite,
    likes: [...tpl.likes],
    dislikes: [...tpl.dislikes],
    restrictions: [...tpl.restrictions],
    expectation: tpl.expectation,
    publicClue: options?.publicClueOverride ?? tpl.publicClue,
    hiddenClue: tpl.hiddenClue,
    revealed: options?.revealed ?? false,
    groupSize: options?.groupSize ?? 1,
    groupName: options?.groupName,
  };
}
