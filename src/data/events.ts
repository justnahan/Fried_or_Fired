import type { AppliedEventEffect, GameEvent } from '../types/game';

/**
 * 6 random mid-order events with meaningful, predictable trade-offs.
 */
export const GAME_EVENTS: Record<string, GameEvent> = {
  extra_two_people: {
    id: 'extra_two_people',
    title: '臨時多 2 位同事加入！',
    description:
      '訂餐窗口急忙傳訊息：「不好意思老闆，剛剛有兩位同事開完會說也要一起吃！」',
    choices: [
      {
        id: 'add_budget',
        label: '請客人追加預算',
        description: '回電請對方追加 NT$280，人數增加 2 人。',
        effectSummary: '人數 +2 ｜ 預算 +$280 ｜ 時間 -2 分鐘',
      },
      {
        id: 'keep_budget',
        label: '維持原預算重新分配',
        description: '不加收錢，由你重新調整品項份量或搭配招待品。',
        effectSummary: '人數 +2 ｜ 預算不變 ｜ 考驗份量分配',
      },
    ],
  },

  drumstick_sold_out: {
    id: 'drumstick_sold_out',
    title: '炸雞腿剛賣完了！',
    description:
      '油鍋旁的備料盒見底了，香酥炸雞腿剛好被前一組客人掃光，需要調整替代主食。',
    choices: [
      {
        id: 'sub_cutlet',
        label: '改補黃金脆皮雞排',
        description: '立刻從冷凍庫補出 3 份雞排備料，雞腿暫停供應。',
        effectSummary: '雞腿庫存歸 0 ｜ 雞排庫存 +3',
      },
      {
        id: 'sub_popcorn',
        label: '回電改換鹹酥雞小份',
        description: '跟客人說一聲，補出 4 份鹹酥雞小份備料，更快出餐。',
        effectSummary: '雞腿庫存歸 0 ｜ 鹹酥雞小份庫存 +4 ｜ 時間 -2 分鐘',
      },
    ],
  },

  sudden_no_spicy: {
    id: 'sudden_no_spicy',
    title: '有人臨時說完全不吃辣！',
    description:
      '訂餐窗口突然補充：「對了！剛才同事提醒我，今天有一位完全不吃辣，千萬別弄到辣的！」',
    choices: [
      {
        id: 'check_myself',
        label: '記下來，我自己檢查訂單',
        description: '把不吃辣禁忌記在名單上，保留所有品項由你手動調整。',
        effectSummary: '新增 1 位不吃辣同事 ｜ 可自行調整辣味品項',
      },
      {
        id: 'ban_spicy',
        label: '這單全面改不辣',
        description: '直接把辣味三角骨與椒麻豆皮先收起來，確保零誤踩。',
        effectSummary: '新增 1 位不吃辣同事 ｜ 辣味品項庫存歸 0',
      },
    ],
  },

  boss_extra_budget: {
    id: 'boss_extra_budget',
    title: '對方主管加碼預算！',
    description:
      '客人開心來電：「我們主管說大家這週辛苦了，多加 NT$260，但希望大家都能吃飽一點！」',
    choices: [
      {
        id: 'accept_bonus',
        label: '收下加碼，讓大家吃更飽',
        description: '預算增加 NT$260，同事對飽足度的期待也小幅提高。',
        effectSummary: '預算 +$260 ｜ 飽足度門檻微幅提高',
      },
      {
        id: 'keep_original',
        label: '維持原單，準時出餐優先',
        description: '婉拒臨時加點以免拖延油鍋，換取較充裕的出餐時間。',
        effectSummary: '預算不變 ｜ 出餐時間 +3 分鐘',
      },
    ],
  },

  rain_delay: {
    id: 'rain_delay',
    title: '外面突然下起大雨！',
    description:
      '天氣驟變，客人想提早過來拿餐避雨，出餐時間變得緊湊。',
    choices: [
      {
        id: 'fast_fry_only',
        label: '只炸 5 分鐘內快炸品項',
        description:
          '暫停 6 分鐘以上品項（雞排、雞腿、大份鹹酥雞、派對拼盤），炸籃內已選的這幾項會移出並退回預算，其餘品項保留。',
        effectSummary: '移出並停售 4 種慢炸品項（退回預算）｜ 時間不減',
      },
      {
        id: 'rush_order',
        label: '照常供應，加快手腳',
        description: '炸籃內容與全菜單皆保留不動，但可用出餐時間少 4 分鐘（超時每分鐘扣 15 分）。',
        effectSummary: '出餐時間 -4 分鐘 ｜ 炸籃與全品項保留',
      },
    ],
  },

  coworker_treats_drinks: {
    id: 'coworker_treats_drinks',
    title: '隔壁部門請喝手搖飲！',
    description:
      '客人傳訊說：「剛才隔壁組請大家喝手搖杯，所以飲料不用點太多，預算可以拿去多買點炸物！」',
    choices: [
      {
        id: 'shift_to_food',
        label: '把預算集中到炸物與小點',
        description: '暫不供應冬瓜茶，甜食控改由地瓜／芋籤／仙草凍滿足。',
        effectSummary: '飲料需求下降 ｜ 冬瓜茶先收起',
      },
      {
        id: 'keep_drinks',
        label: '還是保留飲料選項',
        description: '萬一有人想喝冬瓜茶解膩，菜單維持不變。',
        effectSummary: '飲料需求下降 ｜ 菜單維持原樣',
      },
    ],
  },
};

export const EVENT_IDS = Object.keys(GAME_EVENTS);

export function resolveEventChoice(
  eventId: string,
  choiceId: string,
  currentStock: Record<string, number>,
  coworkerIds: string[]
): AppliedEventEffect {
  switch (eventId) {
    case 'extra_two_people':
      if (choiceId === 'add_budget') {
        return {
          eventId,
          choiceId,
          choiceLabel: '請客人追加預算',
          peopleDelta: 2,
          budgetDelta: 280,
          timeDeltaMinutes: -2,
          summaryText: '人數 +2，預算增加 $280，溝通花費 2 分鐘。',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '維持原預算重新分配',
        peopleDelta: 2,
        summaryText: '人數 +2，維持原預算，請重新調整份量。',
      };

    case 'drumstick_sold_out':
      if (choiceId === 'sub_cutlet') {
        return {
          eventId,
          choiceId,
          choiceLabel: '改補黃金脆皮雞排',
          stockOverrides: {
            chicken_drumstick: 0,
            chicken_cutlet: (currentStock.chicken_cutlet ?? 10) + 3,
          },
          summaryText: '炸雞腿已售完，已補貨 3 份黃金脆皮雞排。',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '回電改換鹹酥雞小份',
        timeDeltaMinutes: -2,
        stockOverrides: {
          chicken_drumstick: 0,
          popcorn_small: (currentStock.popcorn_small ?? 12) + 4,
        },
        summaryText: '炸雞腿已售完，回電改補 4 份鹹酥雞小份（時間 -2 分鐘）。',
      };

    case 'sudden_no_spicy': {
      const targetId = coworkerIds[0];
      if (choiceId === 'ban_spicy') {
        return {
          eventId,
          choiceId,
          choiceLabel: '這單全面改不辣',
          addedRestrictions: targetId
            ? [{ coworkerIds: [targetId], tag: 'spicy' }]
            : [],
          stockOverrides: {
            spicy_cartilage: 0,
            spicy_tofu_skin: 0,
          },
          summaryText: '已標記同事不吃辣，並將辣味品項移出本單。',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '記下來，我自己檢查訂單',
        addedRestrictions: targetId
          ? [{ coworkerIds: [targetId], tag: 'spicy' }]
          : [],
        summaryText: '已標記 1 位同事不吃辣，請留意辣味品項。',
      };
    }

    case 'boss_extra_budget':
      if (choiceId === 'accept_bonus') {
        return {
          eventId,
          choiceId,
          choiceLabel: '收下加碼，讓大家吃更飽',
          budgetDelta: 260,
          requireHigherSatiety: true,
          summaryText: '預算增加 $260，大家期待吃得更有飽足感！',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '維持原單，準時出餐優先',
        timeDeltaMinutes: 3,
        summaryText: '維持原預算，多出 3 分鐘出餐緩衝時間。',
      };

    case 'rain_delay':
      if (choiceId === 'fast_fry_only') {
        return {
          eventId,
          choiceId,
          choiceLabel: '只炸 5 分鐘內快炸品項',
          maxFryMinutes: 5,
          stockOverrides: {
            chicken_cutlet: 0,
            chicken_drumstick: 0,
            popcorn_large: 0,
            set_party_share: 0,
          },
          summaryText: '已暫停 6 分鐘以上慢炸品項，保住原定出餐時間。',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '照常供應，加快手腳',
        timeDeltaMinutes: -4,
        summaryText: '全品項照常供應，但出餐時間減少 4 分鐘。',
      };

    case 'coworker_treats_drinks':
      if (choiceId === 'shift_to_food') {
        return {
          eventId,
          choiceId,
          choiceLabel: '把預算集中到炸物與小點',
          reduceDrinkNeed: true,
          stockOverrides: {
            winter_melon_tea: 0,
          },
          summaryText: '飲料需求下降，已收起冬瓜茶，把預算留給炸物。',
        };
      }
      return {
        eventId,
        choiceId,
        choiceLabel: '還是保留飲料選項',
        reduceDrinkNeed: true,
        summaryText: '飲料需求下降，但保留冬瓜茶供彈性搭配。',
      };

    default:
      return {
        eventId,
        choiceId,
        choiceLabel: '繼續配餐',
        summaryText: '訂單照常進行。',
      };
  }
}
