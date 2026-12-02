import { Body, Controller, Post } from '@nestjs/common';
import { AiAssistantService, ChatResponseDto } from './ai-assistant.service';
import { ChatDto } from './dto/chat.dto';

@Controller('ai-assistant')
export class AiAssistantController {
  constructor(private readonly aiAssistantService: AiAssistantService) {}

  @Post('chat')
  async chat(@Body() dto: ChatDto): Promise<ChatResponseDto> {
    return await this.aiAssistantService.reply(dto);
  }
}