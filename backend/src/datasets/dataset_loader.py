import pandas as pd
import os
from sklearn.preprocessing import LabelEncoder, MinMaxScaler
from torch.utils.data import Dataset
from PIL import Image
import torch

class SkinCancerDataset(Dataset):
    def __init__(self, csv_path='../data/SKIN.csv', img_dir='../data', split='train', transform=None):
        self.df = pd.read_csv(csv_path, sep='\t')
        self.df = self.df.dropna(subset=['age_approx', 'sex', 'diagnosis'])
        self.df = self.df[self.df['split'] == split]
        self.img_dir = img_dir
        self.transform = transform

        # Encode diagnosis
        self.label_encoder = LabelEncoder()
        self.df['label'] = self.label_encoder.fit_transform(self.df['diagnosis'])

        # Encode metadata
        self.sex_encoder = LabelEncoder()
        self.site_encoder = LabelEncoder()
        self.df['sex_encoded'] = self.sex_encoder.fit_transform(self.df['sex'])
        self.df['site_encoded'] = self.site_encoder.fit_transform(self.df['anatom_site_general'])

        # Normalize age
        self.age_scaler = MinMaxScaler()
        self.df['age_normalized'] = self.age_scaler.fit_transform(self.df[['age_approx']])

        # Class weights
        class_counts = self.df['label'].value_counts()
        total = len(self.df)
        self.class_weights = {cls: total / count for cls, count in class_counts.items()}

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        img_path = os.path.join(self.img_dir, row['bcn_filename'])
        image = Image.open(img_path).convert('RGB')
        if self.transform:
            image = self.transform(image)
        label = torch.tensor(row['label'], dtype=torch.long)
        metadata = torch.tensor([row['age_normalized'], row['sex_encoded'], row['site_encoded']], dtype=torch.float)
        return image, metadata, label

    def get_class_names(self):
        return self.label_encoder.classes_

    def get_class_weights(self):
        return self.class_weights
