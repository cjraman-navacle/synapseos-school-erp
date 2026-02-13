import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Enquiry } from './entities/enquiry.entity';
import { EnquiryAssessment } from './entities/enquiry-assessment.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Enquiry, EnquiryAssessment])],
    controllers: [],
    providers: [],
    exports: [TypeOrmModule],
})
export class EnquiryModule { }
