import torch
import torch.nn as nn
from transformers import ViTModel, ViTConfig

class ViTBase(nn.Module):
    def __init__(self, num_classes=8):
        super(ViTBase, self).__init__()
        self.vit = ViTModel.from_pretrained('google/vit-base-patch16-224')
        self.classifier = nn.Linear(self.vit.config.hidden_size, num_classes)

    def forward(self, x):
        outputs = self.vit(x)
        cls_token = outputs.last_hidden_state[:, 0]
        return self.classifier(cls_token)
