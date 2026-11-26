import './sheet.css';
import { defineSheetModule } from '@fumblevtt/sdk';

import { EverywhenChatRoll } from './ChatRoll';
import { createData, getName, parse } from './schema';
import { EverywhenSheet } from './sheet/Sheet';

export default defineSheetModule({
  parse,
  createData,
  getName,
  Sheet: EverywhenSheet,
  ChatRoll: EverywhenChatRoll,
});
